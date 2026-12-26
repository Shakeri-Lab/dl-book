# Third-party notices

The book text is © Heman Shakeri, all rights reserved, and its original code is MIT licensed. The artifacts
and upstream-derived material below retain their own licenses and are not relicensed by
this repository.

## Fashion-MNIST

The fixed subsets in `data/fashion-train.pt` and `data/fashion-test.pt` come from
[Fashion-MNIST](https://github.com/zalandoresearch/fashion-mnist).

> The MIT License (MIT)
>
> Copyright © 2017 Zalando SE, https://tech.zalando.com
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this
> software and associated documentation files (the "Software"), to deal in the
> Software without restriction, including without limitation the rights to use, copy,
> modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
> and to permit persons to whom the Software is furnished to do so, subject to the
> following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies
> or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
> INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
> PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
> CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE
> OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Torchvision and the SqueezeNet checkpoint

`data/squeezenet1_1-imagenet.pt` is the state dictionary distributed by torchvision as
`SqueezeNet1_1_Weights.IMAGENET1K_V1`. Torchvision is BSD-3-Clause licensed. Its project
also warns that pretrained weights may carry separate terms inherited from their
training datasets; users are responsible for checking those terms.

The full-scale Chapter 9 Rivanna experiment also evaluated
`ResNet18_Weights.IMAGENET1K_V1`. That checkpoint is not redistributed here; only
aggregate metrics and learning histories are retained in
`experiments/rivanna/results/`.

> BSD 3-Clause License
>
> Copyright (c) Soumith Chintala 2016, All rights reserved.
>
> Redistribution and use in source and binary forms, with or without modification, are
> permitted provided that the following conditions are met:
>
> 1. Redistributions of source code must retain the above copyright notice, this list
>    of conditions and the following disclaimer.
> 2. Redistributions in binary form must reproduce the above copyright notice, this
>    list of conditions and the following disclaimer in the documentation and/or other
>    materials provided with the distribution.
> 3. Neither the name of the copyright holder nor the names of its contributors may be
>    used to endorse or promote products derived from this software without specific
>    prior written permission.
>
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
> EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
> OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT
> SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT,
> INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED
> TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR
> BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
> CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN
> ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH
> DAMAGE.

## WikiText-2

The full-scale Chapter 10 experiment used WikiText-2, downloaded at run time from the
copy used by the official PyTorch examples. The corpus itself is not redistributed in
this repository; only aggregate metrics, learning histories, and short model-generated
samples are retained. WikiText-2 is made available under the Creative Commons
Attribution-ShareAlike License and the GNU Free Documentation License; see the
[Salesforce WikiText dataset card](https://huggingface.co/datasets/Salesforce/wikitext)
for the dataset description and licensing statement.

## micrograd

The course seed `sources/2-1-backprop.tex` includes a small scalar reverse-mode engine
whose structure follows Andrej Karpathy's educational
[micrograd](https://github.com/karpathy/micrograd) project. The book chapter identifies
that lineage where the example is taught.

> The MIT License (MIT)
>
> Copyright (c) 2020 Andrej Karpathy
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this
> software and associated documentation files (the "Software"), to deal in the
> Software without restriction, including without limitation the rights to use, copy,
> modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
> and to permit persons to whom the Software is furnished to do so, subject to the
> following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies
> or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
> INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
> PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
> HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
> CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE
> OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
