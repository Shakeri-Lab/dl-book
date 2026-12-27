// Shared transport for the mechanism excerpts. A scene is a list of steps (its declared
// beats). The reader either plays it through, with a pause to read each new sentence before
// the picture moves, or takes one step at a time with Back and Next.
(() => {
  if (window.BookPlayback) return;
  window.BookPlayback = function mount(root, render, layout = () => {}) {
    if (root.dataset.ready) return;
    const $ = selector => root.querySelector(selector);
    const pane = $('[data-pane]'), play = $('[data-action="play"]');
    const back = $('[data-step-action="back"]'), next = $('[data-step-action="next"]');
    const range = $('[data-controls] input[type="range"]'), rate = $('[data-speed]');
    const fullscreen = $('[data-action="fullscreen"]'), dialog = $('dialog');
    const notice = $('[data-notice]'), caption = $('[data-caption]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = Number(pane.dataset.duration || range.max);
    const declared = (pane.dataset.beats || '').trim().split(/\s+/)
      .filter(Boolean).map(Number).filter(Number.isFinite);
    const beats = declared.length ? declared : [0];
    // A step ends just short of the next beat, so its sentence and its finished picture stay up.
    const EDGE = 0.001, NUDGE = 1, RESTART = 0.75;
    const endOf = index => index + 1 < beats.length ? beats[index + 1] - EDGE : duration;
    const stepAt = value => beats.reduce((best, beat, index) => value >= beat ? index : best, 0);
    let time = 0, speed = Number(rate.value), playing = false, frame = null;
    let clock = 0, hold = 0, until = duration;

    range.max = String(duration);
    root.dataset.duration = String(duration);
    const step = document.createElement('p');
    step.className = 'mechanism-step';
    step.setAttribute('data-step', '');
    caption.before(step);
    for (const beat of beats.slice(1)) {
      const tick = document.createElement('i');
      tick.style.setProperty('--at', (beat / duration).toFixed(4));
      $('[data-ticks]').append(tick);
    }

    const write = (node, text) => { if (node.textContent !== text) node.textContent = text; };
    const label = (button, text) => {
      button.setAttribute('aria-label', text);
      button.title = text;
      write(button.querySelector('[data-button-label]'), text);
    };
    const sentence = () => caption.textContent.trim();
    // The picture waits while a new sentence is read; a question gets time for a guess.
    const readingTime = () => {
      const words = sentence().split(/\s+/).filter(Boolean).length;
      return Math.min(4, 0.6 + 0.2 * words) + (sentence().endsWith('?') ? 1.5 : 0);
    };
    // Time runs in two parts at every step: the reading pause, then the motion.
    function advance(now) {
      let left = Math.max(0, now - clock) * speed / 1000;
      clock = now;
      const rest = Math.min(hold, left);
      hold -= rest; left -= rest;
      if (hold > 0 || left <= 0) return;
      const from = stepAt(time), stop = Math.min(until, beats[from + 1] ?? duration);
      time = Math.min(stop, time + left);
      if (stepAt(time) !== from) {
        render(time, motion.matches);
        hold = readingTime();
      }
    }
    function draw() {
      const description = render(time, motion.matches);
      const index = stepAt(time), last = index === beats.length - 1 && beats.length > 1;
      const place = `Step ${index + 1} of ${beats.length}`;
      const role = last ? 'Takeaway' : sentence().endsWith('?') ? 'Predict' : '';
      write(step, role ? `${place} · ${role}` : place);
      step.dataset.role = role.toLowerCase();
      range.value = String(time);
      range.setAttribute('aria-valuetext', `${place}. ${description}`);
      root.dataset.time = String(time);
      root.dataset.playing = String(playing);
      root.dataset.step = String(index + 1);
      label(play, playing ? 'Pause' : time === duration ? 'Replay' : 'Play');
      play.dataset.state = playing ? 'pause' : time === duration ? 'replay' : 'play';
      back.setAttribute('aria-disabled', String(time === 0));
      next.setAttribute('aria-disabled', String(time === duration));
    }
    function stop() {
      if (playing) advance(performance.now());
      playing = false;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null; hold = 0;
      draw();
    }
    function tick(now) {
      frame = null;
      if (!playing) return;
      advance(now);
      if (time >= until) { playing = false; hold = 0; }
      draw();
      if (playing) frame = requestAnimationFrame(tick);
    }
    function start(end = duration, pause = 0) {
      if (playing || !root.open || document.hidden) return;
      if (time >= duration) time = 0;
      until = end; hold = pause;
      playing = true;
      clock = performance.now();
      draw();
      frame = requestAnimationFrame(tick);
    }
    function seek(value) {
      stop();
      time = Math.max(0, Math.min(duration, Number.isFinite(value) ? value : 0));
      draw();
    }
    // Next plays one step and stops. Back replays the step on screen; from its start, the one before.
    function goto(index) {
      seek(beats[index]);
      if (!motion.matches) start(endOf(index), NUDGE);
    }
    function move(direction) {
      if (playing) advance(performance.now());
      const index = stepAt(time);
      if (direction > 0) index + 1 < beats.length ? goto(index + 1) : seek(duration);
      else if (time - beats[index] > RESTART) goto(index);
      else if (index > 0) goto(index - 1);
      else seek(0);
    }
    const toggle = () => playing ? stop() : start();
    play.addEventListener('click', toggle);
    back.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    range.addEventListener('input', () => seek(Number(range.value)));
    rate.addEventListener('change', () => {
      if (playing) advance(performance.now());
      speed = [0.5, 1, 1.5, 2].includes(Number(rate.value)) ? Number(rate.value) : 1;
      rate.value = String(speed);
      if (time >= duration) stop(); else draw();
    });
    const native = typeof pane.requestFullscreen === 'function' && document.fullscreenEnabled !== false;
    label(fullscreen, native ? 'Fullscreen' : 'Expand');
    fullscreen.addEventListener('click', async () => {
      notice.textContent = '';
      try {
        if (dialog.open) dialog.close();
        else if (document.fullscreenElement === pane) await document.exitFullscreen();
        else if (native) await pane.requestFullscreen();
        else {
          dialog.append(pane);
          pane.classList.add('is-expanded');
          try { dialog.showModal(); }
          catch (error) { dialog.before(pane); pane.classList.remove('is-expanded'); throw error; }
          label(fullscreen, 'Exit expanded view');
          fullscreen.dataset.state = 'contract';
          layout();
        }
      } catch (_) {
        notice.textContent = 'Fullscreen is unavailable here. The diagram still works on the page.';
      }
    });
    dialog.addEventListener('close', () => {
      stop(); dialog.before(pane); pane.classList.remove('is-expanded');
      label(fullscreen, native ? 'Fullscreen' : 'Expand');
      fullscreen.dataset.state = 'expand';
      layout();
      if (root.open) fullscreen.focus();
    });
    dialog.addEventListener('cancel', stop);
    let wasFullscreen = false;
    document.addEventListener('fullscreenchange', () => {
      const active = document.fullscreenElement === pane;
      label(fullscreen, active ? 'Exit fullscreen' : native ? 'Fullscreen' : 'Expand');
      fullscreen.dataset.state = active ? 'contract' : 'expand';
      if (wasFullscreen && !active) stop();
      wasFullscreen = active; layout();
    });
    root.addEventListener('toggle', () => {
      if (!root.open) {
        stop();
        if (dialog.open) dialog.close();
        if (document.fullscreenElement === pane) document.exitFullscreen().catch(() => {});
      }
      layout();
    });
    root.addEventListener('keydown', event => { if (event.key === 'Escape') stop(); });
    pane.addEventListener('keydown', event => {
      if (event.target !== pane || event.altKey || event.ctrlKey || event.metaKey) return;
      if (![' ', 'k', 'K', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      if (event.repeat && [' ', 'k', 'K'].includes(event.key)) return;
      if ([' ', 'k', 'K'].includes(event.key)) toggle();
      else if (event.key === 'Home' || event.key === 'End') seek(event.key === 'Home' ? 0 : duration);
      else move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
    motion.addEventListener('change', draw);
    window.addEventListener('resize', layout);
    if (typeof ResizeObserver === 'function') new ResizeObserver(layout).observe(pane);
    // Render the first state before exposing controls. Nothing autoplays.
    draw();
    $('[data-controls]').hidden = false;
    root.dataset.ready = 'true';
  };

  // The plumbing a one-picture scene shares: pick the wide or narrow layout, turn the clock
  // into (step, fraction), redraw only when the state changes, and keep the caption, the
  // picture's name and the formula highlights in step. A scene supplies:
  //   modes    {wide, narrow}, each with viewBox: [width, height] and its own geometry
  //   steps    [{name, caption}], one per declared beat
  //   state    (step, fraction) -> plain data; fraction runs 0..1 and rests at 1 in reduced motion
  //   picture  (state, mode, pen) draws the state with the pen below
  //   label    (state) -> the picture's accessible name
  //   lit      {class: [steps]} highlights parts of the formula; shown: first step that prints it
  //   publish  (state) -> data-* values for the tests
  //   dial     optional {value(state), set(state, value), text(value)}: the one value a reader
  //            may drag, in the panel's [data-dial]. Dragging pauses; the timeline takes it back.
  const num = value => String(Number(value.toFixed(4)));
  const clamp01 = value => Math.max(0, Math.min(1, value));
  function makePen(mode) {
    const parts = [];
    const attrs = map => Object.entries(map).filter(([, value]) => value !== undefined && value !== false)
      .map(([key, value]) => ` ${key}="${typeof value === 'number' ? num(value) : value}"`).join('');
    const mark = (tag, cls, map) => parts.push(`<${tag} class="${cls}"${attrs(map)}></${tag}>`);
    return {
      parts,
      text: (x, y, content, cls = '', {anchor = 'middle', size = mode.font, value, ...rest} = {}) =>
        parts.push(`<text x="${num(x)}" y="${num(y)}" class="${cls}" font-size="${num(size)}" text-anchor="${anchor}"${attrs({'data-value': value, ...rest})}>${content}</text>`),
      line: (x1, y1, x2, y2, cls, rest = {}) => mark('line', cls, {x1, y1, x2, y2, ...rest}),
      rect: (x, y, width, height, cls, rest = {}) => mark('rect', cls, {x, y, width: Math.max(0, width), height: Math.max(0, height), ...rest}),
      circle: (cx, cy, r, cls, rest = {}) => mark('circle', cls, {cx, cy, r, ...rest}),
      path: (d, cls, rest = {}) => mark('path', cls, {d, ...rest}),
      // An arrow whose head is part of the path, so no marker ids are needed.
      arrow: (x1, y1, x2, y2, cls, {head = 8, ...rest} = {}) => {
        const length = Math.hypot(x2 - x1, y2 - y1);
        if (length < 0.5) return;
        const tip = Math.min(head, length), ux = (x2 - x1) / length, uy = (y2 - y1) / length;
        const bx = x2 - ux * tip, by = y2 - uy * tip, half = tip * 0.5;
        mark('path', cls, {d: `M${num(x1)} ${num(y1)}L${num(bx)} ${num(by)}M${num(x2)} ${num(y2)}`
          + `L${num(bx - uy * half)} ${num(by + ux * half)}L${num(bx + uy * half)} ${num(by - ux * half)}Z`, ...rest});
      }
    };
  }
  window.BookScene = function scene(id, build) {
    const root = document.getElementById(id);
    if (!root || root.dataset.ready) return;
    const $ = selector => root.querySelector(selector);
    const pane = $('[data-pane]'), figure = $('[data-figure]'), svg = figure.querySelector('svg');
    const drawing = svg.querySelector('[data-drawing]'), caption = $('[data-caption]'), formula = $('[data-formula]');
    svg.querySelectorAll('[data-static-frame]').forEach(node => node.remove());
    const beats = pane.dataset.beats.trim().split(/\s+/).map(Number);
    const duration = Number(pane.dataset.duration);
    const ease = value => { const v = clamp01(value); return v * v * (3 - 2 * v); };
    const {modes, steps, state, picture, label, lit = {}, shown = 0, publish = () => ({}), dial} = build({
      root, $, num, clamp01, ease,
      // Progress through part of a step: 0 before `from`, 1 after `to`, eased between.
      span: (fraction, from, to) => ease((fraction - from) / (to - from)),
      numbers: name => root.dataset[name].trim().split(/\s+/).map(Number)
    });
    let mode = 'wide', lastTime = 0, reduced = false, drawn = '', said = '', chosen = null;
    const measure = () => { mode = (figure.getBoundingClientRect().width || 713) < 600 ? 'narrow' : 'wide'; };
    function render(time, reducedMotion) {
      lastTime = time; reduced = reducedMotion;
      const step = beats.reduce((best, beat, index) => time >= beat ? index : best, 0);
      const end = beats[step + 1] ?? duration;
      const fraction = reducedMotion ? 1 : clamp01((time - beats[step]) / (end - beats[step]));
      const now = chosen === null ? state(step, fraction) : dial.set(state(step, 1), chosen);
      root.dataset.stage = String(step);
      for (const [key, value] of Object.entries(publish(now))) root.dataset[key] = String(value);
      const key = `${mode}/${step}/${JSON.stringify(now, (_, v) => typeof v === 'number' ? Number(v.toFixed(5)) : v)}`;
      if (key !== drawn) {
        drawn = key;
        const pen = makePen(modes[mode]);
        picture(now, modes[mode], pen, step);
        svg.setAttribute('viewBox', `0 0 ${modes[mode].viewBox.join(' ')}`);
        drawing.innerHTML = pen.parts.join('');
        svg.setAttribute('aria-label', label(now, step));
        formula.classList.toggle('is-shown', step >= shown);
        for (const [name, when] of Object.entries(lit)) formula.classList.toggle(name, when.includes(step));
      }
      if (dial) {
        const value = chosen ?? dial.value(now), text = dial.text(value);
        if (chosen === null) knob.value = String(value);
        if (knob.getAttribute('aria-valuetext') !== text) { readout.textContent = text; knob.setAttribute('aria-valuetext', text); }
      }
      // A step's sentence may name a value that the reader has just replaced, so it steps aside.
      const sentence = chosen === null ? steps[step].caption : 'Your own value. Play, Back or Next returns to the steps.';
      if (chosen !== null) { const place = $('[data-step]'); place.textContent = 'Your value'; place.dataset.role = ''; }
      if (said !== sentence) { said = sentence; caption.innerHTML = sentence; }
      return `${steps[step].name}.`;
    }
    const knob = dial && $('[data-dial] input'), readout = dial && $('[data-dial] output');
    if (dial) {
      const release = () => { chosen = null; };
      root.addEventListener('click', event => { if (event.target.closest('[data-step-action], [data-action="play"]')) release(); }, true);
      root.addEventListener('input', event => { if (event.target.closest('[data-controls]')) release(); }, true);
      pane.addEventListener('keydown', event => { if (event.target === pane) release(); }, true);
      knob.addEventListener('input', () => {
        const value = Number(knob.value);
        if (root.dataset.playing === 'true') $('[data-action="play"]').click();
        chosen = value; knob.value = String(value);
        render(lastTime, reduced);
      });
      $('[data-dial]').hidden = false;
    }
    measure();
    window.BookPlayback(root, render, () => { measure(); drawn = ''; render(lastTime, reduced); });
    // The page usually typesets the formula first; this covers a panel opened before it did.
    const typeset = () => { root.dataset.typeset = root.querySelector('mjx-container') ? 'mathjax' : 'none'; };
    if (window.MathJax?.typesetPromise && !root.querySelector('mjx-container')) window.MathJax.typesetPromise([root]).then(typeset, typeset);
    else typeset();
  };
})();
