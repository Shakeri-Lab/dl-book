#!/usr/bin/env python3
"""Export public notebooks and full internal execution references from QMD.

The HTML book remains canonical.  Each notebook contains the same Plan text and
learner-visible Python as one manuscript unit, plus one generated bootstrap cell
that pins the execution environment and fetches only the commit-pinned artifacts
needed by that unit.  The ``echo: false`` cells that draw the unit's figures follow
in source order, folded and tagged ``dlbook-figure``, so running a notebook draws
what its page shows.  Cells that start an Experiment carry its label and title.
An optional internal reference retains every Quarto-converted cell in source order
so CI can execute both forms in the same pinned environment.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
import fnmatch
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile
from typing import Any, Iterable

import nbformat

from notebook_manifest import (
    EXPECTED_NOTEBOOKS,
    NOTEBOOK_UNITS,
    PINNED_REQUIREMENTS,
    PROJECT_ROOT,
    UNITS_BY_SLUG,
    NotebookUnit,
    SupportSelector,
)


REPOSITORY = "Shakeri-Lab/dl-book"
SITE_URL = "https://shakeri-lab.github.io/dl-book/"
COMPANIONS_PATH = PROJECT_ROOT / "data" / "print-companions.json"
EXPECTED_VISIBLE_SURFACES = 199
EXPECTED_HIDDEN_CELLS = 97
EXPECTED_FIGURE_CELLS = 93
EXPECTED_INCLUDED_SURFACES = 5
SUPPORT_START = "# notebook-support-start"
SUPPORT_END = "# notebook-support-end"

DIV_OPEN_RE = re.compile(r"^(:{3,})\s+\{([^}]*)\}\s*$")
CODE_OPEN_RE = re.compile(r"^```(.*)$")
OPTION_RE = re.compile(r"^#\|\s*([\w-]+):\s*(.*?)\s*$", re.MULTILINE)
INCLUDE_RE = re.compile(r'book-include="([^"]+)"')
START_RE = re.compile(r"start-line=(\d+)")
END_RE = re.compile(r"end-line=(\d+)")


@dataclass(frozen=True)
class NativeCell:
    """One executable ``{python}`` cell in source order."""

    ordinal: int
    source_line: int
    body: str
    label: str | None
    hidden: bool


@dataclass(frozen=True)
class Surface:
    """One learner-visible Plan -> Code surface."""

    ordinal: int
    source_line: int
    plan: str
    code: str
    label: str | None
    include: str | None
    executable: bool
    native_ordinal: int | None


@dataclass(frozen=True)
class FigureCell:
    """One folded ``echo: false`` cell that draws, or prepares to draw, a figure."""

    ordinal: int
    native_ordinal: int
    source_line: int
    anchor: str | None
    note: str
    code: str


@dataclass(frozen=True)
class ParsedDocument:
    """The notebook-relevant structure recovered from one QMD file."""

    source: Path
    title: str
    native_cells: tuple[NativeCell, ...]
    surfaces: tuple[Surface, ...]

    @property
    def hidden_cells(self) -> int:
        return sum(cell.hidden for cell in self.native_cells)

    @property
    def included_surfaces(self) -> int:
        return sum(surface.include is not None for surface in self.surfaces)


def _classes(attributes: str) -> set[str]:
    return {
        token.removeprefix(".")
        for token in attributes.split()
        if token.startswith(".")
    }


def _cell_options(body: str) -> dict[str, str]:
    return dict(OPTION_RE.findall(body))


# The manuscript's setup cells pin the reference machine's thread count (docs/compatibility.md).
# A notebook runs elsewhere, in CI and on a reader's machine, at that platform's default,
# which the portable stdout contracts assume, so the pin stays out of the notebooks.
REFERENCE_MACHINE_PIN = "torch.set_num_threads(4)  # pinned: results depend on the CPU thread count"


def learner_code(body: str) -> str:
    """Remove Quarto execution directives, which are not printed as code, and the
    reference machine's thread pin, which belongs to the manuscript's evidence."""

    lines = [
        line for line in body.splitlines()
        if not line.startswith("#|") and line.strip() != REFERENCE_MACHINE_PIN
    ]
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    return "\n".join(lines)


def _included_code(source: Path, opener: str) -> tuple[str, str]:
    include_match = INCLUDE_RE.search(opener)
    if include_match is None:
        raise ValueError(f"Missing book-include path at {source}")
    relative = include_match.group(1)
    include_path = PROJECT_ROOT / relative
    if not include_path.is_file():
        raise FileNotFoundError(f"Included notebook source does not exist: {relative}")
    lines = include_path.read_text(encoding="utf-8").splitlines()
    start_match = START_RE.search(opener)
    end_match = END_RE.search(opener)
    first = int(start_match.group(1)) if start_match else 1
    last = int(end_match.group(1)) if end_match else len(lines)
    if first < 1 or last < first or last > len(lines):
        raise ValueError(
            f"Invalid include range {first}:{last} for {relative} ({len(lines)} lines)"
        )
    return "\n".join(lines[first - 1 : last]), relative


CHAPTER_NUMBERS = PROJECT_ROOT / "filters" / "chapter-numbers.json"
CHAPTER_REF_RE = re.compile(r"\[-@(sec-[\w-]*\w)\]|@(sec-[\w-]*\w)")


def plain_references(text: str) -> str:
    """Write chapter cross-references as the book prints them.

    A notebook has no Quarto to resolve `@sec-...`, so a Plan says "Chapter 9"
    (or "9" for the prefix-suppressed `[-@sec-...]`) with the number from
    filters/chapter-numbers.json, never a label, whose digits are not its number.
    """

    numbers = {
        label: int(entry["number"])
        for label, entry in json.loads(CHAPTER_NUMBERS.read_text(encoding="utf-8")).items()
    }

    def replace(match: re.Match[str]) -> str:
        label = match.group(1) or match.group(2)
        if label not in numbers:
            raise ValueError(f"Plan text cites @{label}, which is not a chapter label")
        return str(numbers[label]) if match.group(1) else f"Chapter {numbers[label]}"

    return CHAPTER_REF_RE.sub(replace, text)


def _compiles(source: str) -> bool:
    try:
        compile(source, "<learner-visible-cell>", "exec")
    except SyntaxError:
        return False
    return True


def _title(lines: list[str], source: Path) -> str:
    for line in lines:
        if line.startswith("# "):
            return re.sub(r"\s+\{[^}]*\}\s*$", "", line[2:]).strip()
    raise ValueError(f"No level-one title in {source}")


def parse_document(source_path: str | Path) -> ParsedDocument:
    """Parse visible panels and native cells without interpreting manuscript prose."""

    source = Path(source_path)
    if not source.is_absolute():
        source = PROJECT_ROOT / source
    lines = source.read_text(encoding="utf-8").splitlines()
    native_cells: list[NativeCell] = []
    surfaces: list[Surface] = []

    panel_fence: str | None = None
    panel_line: int | None = None
    plan_lines: list[str] = []
    in_plan = False
    panel_surfaces = 0
    native_ordinal = 0
    index = 0

    while index < len(lines):
        line = lines[index]
        div_open = DIV_OPEN_RE.match(line)
        if div_open:
            classes = _classes(div_open.group(2))
            if "plan-code" in classes:
                if panel_fence is not None:
                    raise ValueError(f"Nested plan-code panel at {source}:{index + 1}")
                panel_fence = div_open.group(1)
                panel_line = index + 1
                plan_lines = []
                panel_surfaces = 0
                index += 1
                continue
            if panel_fence is not None and "plan" in classes:
                if in_plan:
                    raise ValueError(f"Nested plan at {source}:{index + 1}")
                in_plan = True
                index += 1
                continue

        if in_plan:
            if line == ":::":
                in_plan = False
            else:
                plan_lines.append(line)
            index += 1
            continue

        code_open = CODE_OPEN_RE.match(line)
        if code_open:
            opener = code_open.group(1).strip()
            close = index + 1
            while close < len(lines) and lines[close] != "```":
                close += 1
            if close == len(lines):
                raise ValueError(f"Unclosed code fence at {source}:{index + 1}")
            body = "\n".join(lines[index + 1 : close])
            is_native = opener == "{python}"
            is_include = opener.startswith("{.python ") and "book-include=" in opener

            if is_native:
                native_ordinal += 1
                options = _cell_options(body)
                hidden = options.get("echo", "true").lower() == "false"
                native_cells.append(
                    NativeCell(
                        ordinal=native_ordinal,
                        source_line=index + 1,
                        body=body,
                        label=options.get("label"),
                        hidden=hidden,
                    )
                )
                if not hidden:
                    if panel_fence is None:
                        raise ValueError(
                            f"Visible Python outside Plan -> Code at {source}:{index + 1}"
                        )
                    code = learner_code(body)
                    if not _compiles(code):
                        raise SyntaxError(
                            f"Visible native cell does not compile at {source}:{index + 1}"
                        )
                    panel_surfaces += 1
                    surfaces.append(
                        Surface(
                            ordinal=len(surfaces) + 1,
                            source_line=index + 1,
                            plan=plain_references("\n".join(plan_lines).strip()),
                            code=code,
                            label=options.get("label"),
                            include=None,
                            executable=True,
                            native_ordinal=native_ordinal,
                        )
                    )
            elif is_include:
                if panel_fence is None:
                    raise ValueError(
                        f"Included Python outside Plan -> Code at {source}:{index + 1}"
                    )
                code, include = _included_code(source, opener)
                panel_surfaces += 1
                surfaces.append(
                    Surface(
                        ordinal=len(surfaces) + 1,
                        source_line=index + 1,
                        plan=plain_references("\n".join(plan_lines).strip()),
                        code=code,
                        label=None,
                        include=include,
                        executable=_compiles(code),
                        native_ordinal=None,
                    )
                )
            index = close + 1
            continue

        if panel_fence is not None and line == panel_fence:
            if not plan_lines:
                raise ValueError(f"Empty Plan at {source}:{panel_line}")
            if panel_surfaces != 1:
                raise ValueError(
                    f"Plan -> Code panel at {source}:{panel_line} has "
                    f"{panel_surfaces} visible surfaces"
                )
            panel_fence = None
            panel_line = None
            plan_lines = []
            panel_surfaces = 0
            index += 1
            continue

        index += 1

    if panel_fence is not None:
        raise ValueError(f"Unclosed Plan -> Code panel at {source}:{panel_line}")
    return ParsedDocument(
        source=source,
        title=_title(lines, source),
        native_cells=tuple(native_cells),
        surfaces=tuple(surfaces),
    )


def collect_surfaces(source_path: str | Path) -> tuple[Surface, ...]:
    """Public audit API: return the ordered learner-visible surfaces."""

    return parse_document(source_path).surfaces


def _support_code(document: ParsedDocument, selector: SupportSelector | None) -> str:
    if selector is None:
        return ""
    candidates = [
        cell
        for cell in document.native_cells
        if (
            selector.cell_label is not None
            and cell.label == selector.cell_label
        )
        or (
            selector.cell_ordinal is not None
            and cell.ordinal == selector.cell_ordinal
        )
    ]
    if len(candidates) != 1:
        raise ValueError(
            f"Support selector matched {len(candidates)} cells in {document.source}"
        )
    cell = candidates[0]
    if not cell.hidden:
        raise ValueError(
            "Notebook support must come from an echo:false cell: "
            f"{document.source}:{cell.source_line}"
        )
    code = learner_code(cell.body)
    if selector.delimited:
        lines = code.splitlines()
        starts = [i for i, line in enumerate(lines) if line == SUPPORT_START]
        ends = [i for i, line in enumerate(lines) if line == SUPPORT_END]
        if len(starts) != 1 or len(ends) != 1 or starts[0] >= ends[0]:
            raise ValueError(
                f"Expected one ordered notebook support delimiter pair in {document.source}"
            )
        code = "\n".join(lines[starts[0] + 1 : ends[0]]).strip()
    if re.search(r"(^|\W)print\s*\(", code):
        raise ValueError(f"Notebook support must remain silent: {document.source}")
    plotting_calls = ("plt.figure(", "plt.subplots(", "plt.show(", ".add_patch(")
    if any(call in code for call in plotting_calls):
        raise ValueError(f"Notebook support contains plotting work: {document.source}")
    if not _compiles(code):
        raise SyntaxError(f"Notebook support does not compile: {document.source}")
    return code


PLOTTING_CALLS = ("plt.figure(", "plt.subplots(")
FIGURE_DIV_RE = re.compile(r"^:{3,}\s*\{#(fig-[\w-]+)")
UNRESOLVED_RE = re.compile(r"@(?:fig|tbl|eq|lst|sec)-|\\\\")


def page_url(source: str) -> str:
    """The published page of one manuscript source."""

    return SITE_URL + str(Path(source).with_suffix(".html").as_posix())


def _figure_identity(lines: list[str], cell: NativeCell) -> tuple[str | None, str]:
    """Return a hidden cell's figure ID and caption, from its options or its div."""

    if cell.label is not None and cell.label.startswith("fig-"):
        caption = _cell_options(cell.body).get("fig-cap", "").strip().strip('"')
        return cell.label, caption
    above = cell.source_line - 2
    while above >= 0 and not lines[above].strip():
        above -= 1
    div = FIGURE_DIV_RE.match(lines[above]) if above >= 0 else None
    if div is None:
        return None, ""
    index = cell.source_line
    while lines[index] != "```":
        index += 1
    caption: list[str] = []
    for line in lines[index + 1 :]:
        if line.startswith(":::"):
            break
        caption.append(line)
    paragraphs = [" ".join(p.split()) for p in "\n".join(caption).split("\n\n")]
    return div.group(1), next((p for p in reversed(paragraphs) if p), "").replace("--", "–")


def collect_figure_cells(
    document: ParsedDocument, unit: NotebookUnit
) -> tuple[FigureCell, ...]:
    """Return the hidden cells a public notebook needs to draw the unit's figures.

    A cell that the bootstrap already runs whole as support is not repeated. A cell
    that supplies only a delimited part of itself is, because the drawing helpers
    outside the delimiters are what the later figure cells call.
    """

    lines = document.source.read_text(encoding="utf-8").splitlines()
    cells: list[FigureCell] = []
    for cell in document.native_cells:
        if not cell.hidden:
            continue
        support = unit.support is not None and (
            (cell.label is not None and cell.label == unit.support.cell_label)
            or cell.ordinal == unit.support.cell_ordinal
        )
        if support and not unit.support.delimited:
            continue
        code = learner_code(cell.body)
        if re.search(r"(^|\W)print\s*\(", code):
            raise ValueError(
                f"Figure cell prints, so its output belongs in a visible cell: "
                f"{document.source}:{cell.source_line}"
            )
        code = "\n".join(
            line for line in code.splitlines() if line not in (SUPPORT_START, SUPPORT_END)
        ).strip()
        draws = any(call in code for call in PLOTTING_CALLS)
        anchor, caption = _figure_identity(lines, cell)
        if draws and anchor is None:
            raise ValueError(
                f"Figure cell has no figure ID: {document.source}:{cell.source_line}"
            )
        if draws:
            options = _cell_options(cell.body)
            if "figsize" not in code and "fig-width" in options:
                size = f"({options['fig-width']}, {options['fig-height']})"
                code = f'plt.rcParams["figure.figsize"] = {size}\n' + code
            first = re.split(r"(?<=[.?])\s", caption, maxsplit=1)[0].rstrip(":")
            first = plain_references(first)
            title = "" if UNRESOLVED_RE.search(first) else f" {first}"
            note = (
                f"**Figure.**{title} "
                f"[Open it in the chapter]({page_url(unit.source)}#{anchor})."
            )
        else:
            note = "**Figure helpers.** The figure cells below call these functions."
        if not _compiles(code):
            raise SyntaxError(
                f"Figure cell does not compile: {document.source}:{cell.source_line}"
            )
        cells.append(
            FigureCell(
                ordinal=len(cells) + 1,
                native_ordinal=cell.ordinal,
                source_line=cell.source_line,
                anchor=anchor,
                note=note,
                code=code,
            )
        )
    return tuple(cells)


def _heading_identifier(line: str) -> str | None:
    """The ID that Pandoc gives a heading with no explicit one."""

    heading = re.match(r"^#{2,}\s+(.*?)\s*$", line)
    if heading is None or re.search(r"\{[^}]*#[^}]*\}$", heading.group(1)):
        return None
    text = re.sub(r"\s*\{[^}]*\}$", "", heading.group(1)).lower()
    text = re.sub(r"[^\w\s.-]", "", text)
    return re.sub(r"^[^a-z]+", "", re.sub(r"\s+", "-", text)) or None


def experiment_headings(
    document: ParsedDocument, unit: NotebookUnit, figures: tuple[FigureCell, ...]
) -> dict[int, str]:
    """Map a cell's source line to the headings of the Experiments that start there."""

    page = Path(unit.source).with_suffix(".html").as_posix()
    lines = document.source.read_text(encoding="utf-8").splitlines()
    exported = {surface.source_line for surface in document.surfaces} | {
        figure.source_line for figure in figures
    }
    labels = {
        cell.label: cell.source_line
        for cell in document.native_cells
        if cell.label and cell.source_line in exported
    }
    entries = json.loads(COMPANIONS_PATH.read_text(encoding="utf-8"))["entries"]
    headings: dict[int, list[str]] = {}
    for entry in entries:
        if entry["page"] != page or not entry["label"].startswith("Experiment"):
            continue
        anchor = entry["anchor"]
        line = labels.get(anchor) or labels.get(anchor.removeprefix("cell-"))
        if line is None:
            pattern = re.compile(r"\{[^}]*#" + re.escape(anchor) + r"(?![\w-])")
            found = [
                n for n, text in enumerate(lines, start=1)
                if pattern.search(text) or _heading_identifier(text) == anchor
            ]
            if len(found) != 1:
                raise ValueError(f"{entry['label']}: #{anchor} is not one place in {page}")
            line = found[0]
            # A section may open with a schematic; its Experiment starts at the first run.
            line = next(
                (s.source_line for s in document.surfaces if s.source_line >= line), None
            )
        start = line
        if start is None:
            raise ValueError(f"{entry['label']}: no notebook cell follows #{anchor}")
        headings.setdefault(start, []).append(
            f"### {entry['label']}: {entry['title']}\n\n"
            f"[Open it in the chapter]({SITE_URL}{page}#{anchor})."
        )
    return {line: "\n\n".join(items) for line, items in headings.items()}


def _with_heading(heading: str | None, text: str) -> str:
    return f"{heading}\n\n{text}" if heading else text


def plan_markdown(surface: Surface, headings: dict[int, str]) -> str:
    """The markdown cell that precedes one learner-visible surface."""

    return _with_heading(headings.get(surface.source_line), "**Plan**\n\n" + surface.plan)


def figure_markdown(figure: FigureCell, headings: dict[int, str]) -> str:
    """The markdown cell that precedes one folded figure cell."""

    return _with_heading(headings.get(figure.source_line), figure.note)


def _git(*arguments: str, binary: bool = False) -> str | bytes:
    result = subprocess.run(
        ["git", *arguments],
        cwd=PROJECT_ROOT,
        check=True,
        capture_output=True,
        text=not binary,
    )
    return result.stdout


def resolve_revision(revision: str) -> str:
    return str(_git("rev-parse", f"{revision}^{{commit}}")).strip()


def _revision_files(revision: str) -> tuple[str, ...]:
    listing = str(_git("ls-tree", "-r", "--name-only", revision))
    return tuple(line for line in listing.splitlines() if line)


def _asset_records(unit: NotebookUnit, revision: str) -> tuple[dict[str, str], ...]:
    revision_files = _revision_files(revision)
    selected: set[str] = set()
    for pattern in unit.assets:
        matches = sorted(fnmatch.filter(revision_files, pattern))
        if not matches:
            raise FileNotFoundError(
                f"Notebook asset pattern has no match at {revision}: {pattern}"
            )
        selected.update(matches)

    records = []
    for path in sorted(selected):
        payload = bytes(_git("show", f"{revision}:{path}", binary=True))
        records.append({"path": path, "sha256": hashlib.sha256(payload).hexdigest()})
    return tuple(records)


def _bootstrap_source(
    *,
    document: ParsedDocument,
    unit: NotebookUnit,
    revision: str,
    assets: tuple[dict[str, str], ...],
    support: str,
    repository: str,
    reference: bool = False,
) -> str:
    requirements = json.dumps(list(PINNED_REQUIREMENTS), indent=4)
    asset_json = json.dumps(list(assets), indent=4)
    source_dir = Path(unit.source).parent.as_posix()
    source_url = f"https://github.com/{repository}/blob/{revision}/{unit.source}"
    lines = [
        f"# {document.title}",
        "# Generated from the canonical HTML manuscript. Run this cell first.",
        f"# Source: {source_url}",
        "",
        "from importlib.metadata import PackageNotFoundError, version as package_version",
        "import hashlib as _bootstrap_hashlib",
        "from http.client import HTTPException as _BootstrapHTTPException",
        "import os as _bootstrap_os",
        "from pathlib import Path as _BootstrapPath",
        "import subprocess as _bootstrap_subprocess",
        "import sys as _bootstrap_sys",
        "import time as _bootstrap_time",
        "import urllib.request as _bootstrap_urlrequest",
        "",
        f"_BOOK_REVISION = {revision!r}",
        f"_PINNED_REQUIREMENTS = {requirements}",
        f"_BOOK_ASSETS = {asset_json}",
        "",
        "def _installed_requirement(requirement: str) -> bool:",
        "    name, expected = requirement.split('==', 1)",
        "    try:",
        "        return package_version(name) == expected",
        "    except PackageNotFoundError:",
        "        return False",
        "",
        "_BOOK_SOURCES = (",
        f"    ('https://raw.githubusercontent.com/{repository}/' + _BOOK_REVISION + '/', ''),",
        f"    ('https://api.github.com/repos/{repository}/contents/',",
        "     '?ref=' + _BOOK_REVISION),",
        ")",
        "",
        "def _bootstrap_fetch(path, destination, waits=(2, 8, 20, 40)) -> None:",
        "    # Two addresses serve the same file. If both are busy, wait and ask again.",
        "    for _wait in (*waits, None):",
        "        for _start, _end in _BOOK_SOURCES:",
        "            _request = _bootstrap_urlrequest.Request(",
        "                _start + path + _end,",
        "                headers={'Accept': 'application/vnd.github.raw+json'},",
        "            )",
        "            try:",
        "                with _bootstrap_urlrequest.urlopen(_request, timeout=60) as _reply:",
        "                    destination.write_bytes(_reply.read())",
        "                return",
        "            except (OSError, _BootstrapHTTPException) as _error:",
        "                _status = getattr(_error, 'code', None) or 503",
        "                if _status < 500 and _status not in (403, 429):",
        "                    raise",
        "                _failure = _error",
        "        if _wait is not None:",
        "            _bootstrap_time.sleep(_wait)",
        "    raise _failure",
        "",
        "_missing_requirements = [",
        "    item for item in _PINNED_REQUIREMENTS if not _installed_requirement(item)",
        "]",
        "if _missing_requirements:",
        "    _bootstrap_install = _bootstrap_subprocess.run(",
        "        [_bootstrap_sys.executable, '-m', 'pip', 'install', '--quiet',",
        "         *_missing_requirements],",
        "        check=False, capture_output=True, text=True,",
        "    )",
        "    if _bootstrap_install.returncode != 0:",
        "        raise RuntimeError(_bootstrap_install.stdout + _bootstrap_install.stderr)",
        "",
        "_bootstrap_base = _BootstrapPath(",
        "    _bootstrap_os.environ.get(",
        "        'DLBOOK_NOTEBOOK_ROOT',",
        "        '/content' if _BootstrapPath('/content').is_dir()",
        "        else str(_BootstrapPath.home() / '.cache'),",
        "    )",
        ")",
        "_BOOK_ROOT = _bootstrap_base / f'dl-book-{_BOOK_REVISION[:12]}'",
        "for _record in _BOOK_ASSETS:",
        "    _destination = _BOOK_ROOT / _record['path']",
        "    _destination.parent.mkdir(parents=True, exist_ok=True)",
        "    _valid = (",
        "        _destination.is_file()",
        "        and _bootstrap_hashlib.sha256(_destination.read_bytes()).hexdigest()",
        "        == _record['sha256']",
        "    )",
        "    if not _valid:",
        "        _temporary = _destination.with_suffix(_destination.suffix + '.part')",
        "        _bootstrap_fetch(_record['path'], _temporary)",
        "        _digest = _bootstrap_hashlib.sha256(_temporary.read_bytes()).hexdigest()",
        "        if _digest != _record['sha256']:",
        "            _temporary.unlink(missing_ok=True)",
        "            raise RuntimeError(f\"Checksum mismatch for {_record['path']}\")",
        "        _temporary.replace(_destination)",
        "",
        "(_BOOK_ROOT / " + repr(source_dir) + ").mkdir(parents=True, exist_ok=True)",
        "_bootstrap_sys.path.insert(0, str(_BOOK_ROOT / 'code'))",
        "_bootstrap_os.chdir(_BOOK_ROOT / " + repr(source_dir) + ")",
        "",
        (
            "# Canonical hidden cells follow in source order in this internal reference."
            if reference
            else "# Hidden manuscript support required by later learner-visible cells."
        ),
        (
            "# They are retained here as the execution control for the compact artifact."
            if reference
            else "# The cells that draw the figures follow in place, folded."
        ),
        "import torch",
        "from torch import nn",
    ]
    if support:
        lines.extend(("", support))
    lines.extend(("", "assert _BOOK_ROOT.is_dir()"))
    return "\n".join(lines)


def _quarto_conversion(document: ParsedDocument) -> Any:
    """Return Quarto's notebook conversion after checking native Python parity."""

    with tempfile.TemporaryDirectory(prefix="dlbook-quarto-convert-") as directory:
        output = Path(directory) / (document.source.stem + ".ipynb")
        subprocess.run(
            ["quarto", "convert", str(document.source), "--output", str(output)],
            cwd=PROJECT_ROOT,
            check=True,
            capture_output=True,
            text=True,
        )
        raw = nbformat.read(output, as_version=4)
    for cell in raw.cells:
        # The canonical reference runs beside the public notebook in CI, so it drops the
        # reference machine's thread pin too (see REFERENCE_MACHINE_PIN).
        if cell.cell_type == "code":
            cell.source = "\n".join(
                line for line in cell.source.split("\n")
                if line.strip() != REFERENCE_MACHINE_PIN
            )
    raw_code = [cell for cell in raw.cells if cell.cell_type == "code"]
    if len(raw_code) != len(document.native_cells):
        raise ValueError(
            f"quarto convert emitted {len(raw_code)} code cells for "
            f"{document.source}, expected {len(document.native_cells)}"
        )
    for converted, native in zip(raw_code, document.native_cells, strict=True):
        if learner_code(converted.source) != learner_code(native.body):
            raise ValueError(
                f"quarto convert changed Python at {document.source}:{native.source_line}"
            )
    return raw


def _surface_metadata(surface: Surface) -> dict[str, Any]:
    return {
        "surface_ordinal": surface.ordinal,
        "source_line": surface.source_line,
        "label": surface.label,
        "include": surface.include,
        "executable": surface.executable,
        "native_ordinal": surface.native_ordinal,
    }


def _support_metadata(unit: NotebookUnit, support: str) -> dict[str, Any] | None:
    if unit.support is None:
        if support:
            raise ValueError(f"Unselected notebook support found for {unit.source}")
        return None
    if not support:
        raise ValueError(f"Selected notebook support is empty for {unit.source}")
    return {
        "source": unit.source,
        "cell_label": unit.support.cell_label,
        "cell_ordinal": unit.support.cell_ordinal,
        "delimited": unit.support.delimited,
        "sha256": hashlib.sha256(support.encode("utf-8")).hexdigest(),
    }


def _figure_metadata(figure: FigureCell) -> dict[str, Any]:
    return {
        "figure_ordinal": figure.ordinal,
        "native_ordinal": figure.native_ordinal,
        "source_line": figure.source_line,
        "anchor": figure.anchor,
        "learner_visible": False,
    }


def _figure_cells(figure: FigureCell, headings: dict[int, str]) -> list[Any]:
    """One note and one folded code cell: Jupyter and Colab both keep it closed."""

    note = nbformat.v4.new_markdown_cell(
        figure_markdown(figure, headings),
        metadata={"tags": ["dlbook-figure-note"], "dlbook": _figure_metadata(figure)},
    )
    note["id"] = f"figure-note-{figure.ordinal:03d}"
    code = nbformat.v4.new_code_cell(
        figure.code,
        metadata={
            "tags": ["dlbook-figure"],
            "dlbook": _figure_metadata(figure),
            "cellView": "form",
            "jupyter": {"source_hidden": True},
        },
    )
    code["id"] = f"figure-{figure.ordinal:03d}"
    return [note, code]


def _build_notebook(
    unit: NotebookUnit,
    revision: str,
    *,
    repository: str = REPOSITORY,
    document: ParsedDocument | None = None,
    converted: Any | None = None,
) -> Any:
    """Build one unexecuted notebook from an already-resolved revision."""

    document = document or parse_document(unit.source)
    if converted is None:
        _quarto_conversion(document)
    support = _support_code(document, unit.support)
    support_metadata = _support_metadata(unit, support)
    figures = collect_figure_cells(document, unit)
    headings = experiment_headings(document, unit, figures)
    assets = _asset_records(unit, revision)
    source_url = f"https://github.com/{repository}/blob/{revision}/{unit.source}"

    metadata = {
        "kernelspec": {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3",
        },
        "language_info": {"name": "python", "version": "3.12"},
        "dlbook": {
            "source": unit.source,
            "slug": unit.slug,
            "revision": revision,
            "source_url": source_url,
            "requirements": list(PINNED_REQUIREMENTS),
            "assets": list(assets),
            "support": support_metadata,
            "learner_visible_surfaces": len(document.surfaces),
            "figure_cells": len(figures),
        },
    }

    bootstrap_source = _bootstrap_source(
        document=document,
        unit=unit,
        revision=revision,
        assets=assets,
        support=support,
        repository=repository,
    )
    if not _compiles(bootstrap_source):
        raise SyntaxError(f"Notebook bootstrap does not compile: {unit.source}")
    bootstrap = nbformat.v4.new_code_cell(
        bootstrap_source,
        metadata={
            "tags": ["dlbook-bootstrap", "dlbook-support"],
            "dlbook": {
                "executable": True,
                "learner_visible": False,
                "support": support_metadata,
            },
        },
    )
    bootstrap["id"] = "bootstrap"
    cells = [bootstrap]
    pending = list(figures)
    for surface in document.surfaces:
        while pending and pending[0].source_line < surface.source_line:
            cells.extend(_figure_cells(pending.pop(0), headings))
        surface_meta = _surface_metadata(surface)
        plan = nbformat.v4.new_markdown_cell(
            plan_markdown(surface, headings),
            metadata={"tags": ["dlbook-plan"], "dlbook": surface_meta},
        )
        plan["id"] = f"plan-{surface.ordinal:03d}"
        cells.append(plan)
        if surface.executable:
            visible = nbformat.v4.new_code_cell(
                surface.code,
                metadata={"tags": ["dlbook-visible"], "dlbook": surface_meta},
            )
        else:
            visible = nbformat.v4.new_markdown_cell(
                "```python\n" + surface.code + "\n```",
                metadata={
                    "tags": ["dlbook-visible", "dlbook-listing"],
                    "dlbook": surface_meta,
                },
            )
        visible["id"] = f"surface-{surface.ordinal:03d}"
        cells.append(visible)
    for figure in pending:
        cells.extend(_figure_cells(figure, headings))

    notebook = nbformat.v4.new_notebook(cells=cells, metadata=metadata)
    notebook["nbformat_minor"] = 5
    for cell in notebook.cells:
        if cell.cell_type == "code":
            cell.execution_count = None
            cell.outputs = []
    return notebook


def _build_reference_notebook(
    unit: NotebookUnit,
    revision: str,
    *,
    repository: str = REPOSITORY,
    document: ParsedDocument | None = None,
    converted: Any | None = None,
) -> Any:
    """Build the deterministic, non-public full Quarto execution reference."""

    document = document or parse_document(unit.source)
    if converted is None:
        converted = _quarto_conversion(document)
    assets = _asset_records(unit, revision)
    source_url = f"https://github.com/{repository}/blob/{revision}/{unit.source}"
    metadata = {
        "kernelspec": {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3",
        },
        "language_info": {"name": "python", "version": "3.12"},
        "dlbook": {
            "kind": "canonical-quarto-reference",
            "source": unit.source,
            "slug": unit.slug,
            "revision": revision,
            "source_url": source_url,
            "requirements": list(PINNED_REQUIREMENTS),
            "assets": list(assets),
            "native_cells": len(document.native_cells),
            "learner_visible_native_cells": sum(
                not cell.hidden for cell in document.native_cells
            ),
            "learner_visible_surfaces": len(document.surfaces),
        },
    }
    bootstrap_source = _bootstrap_source(
        document=document,
        unit=unit,
        revision=revision,
        assets=assets,
        support="",
        repository=repository,
        reference=True,
    )
    if not _compiles(bootstrap_source):
        raise SyntaxError(f"Reference bootstrap does not compile: {unit.source}")
    bootstrap = nbformat.v4.new_code_cell(
        bootstrap_source,
        metadata={
            "tags": ["dlbook-reference-bootstrap"],
            "dlbook": {"learner_visible": False, "reference": True},
        },
    )
    bootstrap["id"] = "reference-bootstrap"
    bootstrap.execution_count = None
    bootstrap.outputs = []

    cells = [bootstrap]
    surface_by_native = {
        surface.native_ordinal: surface.ordinal
        for surface in document.surfaces
        if surface.native_ordinal is not None
    }
    native_index = 0
    for converted_index, raw_cell in enumerate(converted.cells, start=1):
        cell = nbformat.from_dict(json.loads(json.dumps(raw_cell)))
        cell["id"] = f"reference-{converted_index:04d}"
        raw_metadata = dict(cell.get("metadata", {}))
        if cell.cell_type == "code":
            native = document.native_cells[native_index]
            native_index += 1
            visibility_tag = (
                "dlbook-reference-hidden"
                if native.hidden
                else "dlbook-reference-visible"
            )
            raw_metadata["tags"] = ["dlbook-reference", visibility_tag]
            raw_metadata["dlbook"] = {
                "native_ordinal": native.ordinal,
                "surface_ordinal": surface_by_native.get(native.ordinal),
                "source_line": native.source_line,
                "label": native.label,
                "learner_visible": not native.hidden,
            }
            cell.execution_count = None
            cell.outputs = []
        else:
            raw_metadata["tags"] = ["dlbook-reference-narrative"]
            raw_metadata["dlbook"] = {"learner_visible": False, "reference": True}
        cell["metadata"] = raw_metadata
        cells.append(cell)

    if native_index != len(document.native_cells):
        raise ValueError(
            f"Reference retained {native_index} native cells for {unit.source}; "
            f"expected {len(document.native_cells)}"
        )
    notebook = nbformat.v4.new_notebook(cells=cells, metadata=metadata)
    notebook["nbformat_minor"] = 5
    return notebook


def build_notebook(
    unit: NotebookUnit,
    revision: str,
    *,
    repository: str = REPOSITORY,
) -> Any:
    """Build one unexecuted notebook node from a manifest unit."""

    return _build_notebook(
        unit,
        resolve_revision(revision),
        repository=repository,
    )


def build_reference_notebook(
    unit: NotebookUnit,
    revision: str,
    *,
    repository: str = REPOSITORY,
) -> Any:
    """Build one unexecuted full reference notebook from a manifest unit."""

    return _build_reference_notebook(
        unit,
        resolve_revision(revision),
        repository=repository,
    )


def validate_book_contract() -> dict[str, int]:
    """Assert that the checked manifest still describes the promised book surface."""

    documents = [parse_document(unit.source) for unit in NOTEBOOK_UNITS]
    counts = {
        "notebooks": len(documents),
        "visible_surfaces": sum(len(document.surfaces) for document in documents),
        "hidden_cells": sum(document.hidden_cells for document in documents),
        "figure_cells": sum(
            len(collect_figure_cells(document, unit))
            for document, unit in zip(documents, NOTEBOOK_UNITS, strict=True)
        ),
        "included_surfaces": sum(document.included_surfaces for document in documents),
        "nonexecutable_listings": sum(
            not surface.executable
            for document in documents
            for surface in document.surfaces
        ),
    }
    expected = {
        "notebooks": EXPECTED_NOTEBOOKS,
        "visible_surfaces": EXPECTED_VISIBLE_SURFACES,
        "hidden_cells": EXPECTED_HIDDEN_CELLS,
        "figure_cells": EXPECTED_FIGURE_CELLS,
        "included_surfaces": EXPECTED_INCLUDED_SURFACES,
        "nonexecutable_listings": 1,
    }
    if counts != expected:
        raise ValueError(f"Notebook surface contract changed: {counts}; expected {expected}")
    return counts


def export_notebooks(
    output_dir: str | Path,
    revision: str,
    slugs: Iterable[str] | None = None,
    *,
    repository: str = REPOSITORY,
    reference_output_dir: str | Path | None = None,
) -> tuple[Path, ...]:
    """Export selected source notebooks without outputs or execution counts."""

    validate_book_contract()
    resolved = resolve_revision(revision)
    selected_slugs = list(slugs) if slugs is not None else [
        unit.slug for unit in NOTEBOOK_UNITS
    ]
    unknown = sorted(set(selected_slugs) - set(UNITS_BY_SLUG))
    if unknown:
        raise ValueError("Unknown notebook slug(s): " + ", ".join(unknown))
    if len(set(selected_slugs)) != len(selected_slugs):
        raise ValueError("Notebook slugs must not be repeated")

    destination = Path(output_dir)
    destination.mkdir(parents=True, exist_ok=True)
    reference_destination = (
        Path(reference_output_dir) if reference_output_dir is not None else None
    )
    if reference_destination is not None:
        reference_destination.mkdir(parents=True, exist_ok=True)
    written = []
    for slug in selected_slugs:
        unit = UNITS_BY_SLUG[slug]
        document = parse_document(unit.source)
        converted = _quarto_conversion(document)
        notebook = _build_notebook(
            unit,
            resolved,
            repository=repository,
            document=document,
            converted=converted,
        )
        path = destination / f"{unit.slug}.ipynb"
        temporary = path.with_suffix(".ipynb.tmp")
        nbformat.write(notebook, temporary)
        temporary.replace(path)
        written.append(path)
        print(
            f"exported {unit.slug}: "
            f"{notebook.metadata['dlbook']['learner_visible_surfaces']} surfaces, "
            f"{notebook.metadata['dlbook']['figure_cells']} figure cells"
        )
        if reference_destination is not None:
            reference = _build_reference_notebook(
                unit,
                resolved,
                repository=repository,
                document=document,
                converted=converted,
            )
            reference_path = reference_destination / f"{unit.slug}.ipynb"
            reference_temporary = reference_path.with_suffix(".ipynb.tmp")
            nbformat.write(reference, reference_temporary)
            reference_temporary.replace(reference_path)
            print(
                f"exported {unit.slug} reference: "
                f"{reference.metadata['dlbook']['native_cells']} native cells"
            )
    return tuple(written)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output-dir",
        default="build/notebooks/source",
        help="Directory for unexecuted public notebooks",
    )
    parser.add_argument(
        "--revision",
        default="HEAD",
        help="Git revision embedded in source and asset URLs (default: HEAD)",
    )
    parser.add_argument(
        "--reference-output-dir",
        help=(
            "Optional directory for full Quarto-converted internal execution "
            "references"
        ),
    )
    parser.add_argument(
        "--slug",
        action="append",
        help="Export only this manifest slug; repeat to select more than one",
    )
    parser.add_argument(
        "--repository",
        default=REPOSITORY,
        help="GitHub owner/repository used for source and raw asset URLs",
    )
    args = parser.parse_args()
    counts = validate_book_contract()
    print(
        "notebook contract: "
        + ", ".join(f"{key}={value}" for key, value in counts.items())
    )
    export_notebooks(
        args.output_dir,
        args.revision,
        args.slug,
        repository=args.repository,
        reference_output_dir=args.reference_output_dir,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
