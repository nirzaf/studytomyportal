"""Offline staging of a same-origin browser voice pack from local, reviewed assets."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import json
from shutil import copyfile
import numpy as np
from kokoro_onnx.tokenizer import DEFAULT_VOCAB

parser = ArgumentParser()
parser.add_argument('runtime', type=Path, help='isolated node_modules')
parser.add_argument('model', type=Path)
parser.add_argument('voices', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--voice', default='bf_emma')
parser.add_argument('--vocab', type=Path)
args = parser.parse_args()
output = args.output
output.mkdir(parents=True, exist_ok=True)
ort = args.runtime / 'onnxruntime-web'
phonemes = args.runtime / 'phonemizer'
for dep, version in [(ort, '1.31.1'), (phonemes, '1.2.1')]:
    if json.loads((dep / 'package.json').read_text())['version'] != version:
        raise ValueError('Verify runtime version before changing the pack')
for source, name in [
    (ort/'dist/ort.webgpu.min.mjs', 'ort-v1.mjs'),
    (ort/'dist/ort-wasm-simd-threaded.jsep.mjs', 'wasm-v1.mjs'),
    (ort/'dist/ort-wasm-simd-threaded.jsep.wasm', 'wasm-v1.wasm'),
    (phonemes/'dist/phonemizer.js', 'phonemizer-v1.mjs'),
    (Path(__file__).with_name('worker.mjs'), 'worker-v1.mjs'),
    (args.model,'model-v1.onnx'),
]:
    copyfile(source, output/('tomy-'+name))
for dep in [ort, phonemes]:
    for notice in ['LICENSE', 'NOTICE', 'ThirdPartyNotices.txt']:
        if (dep / notice).is_file():
            copyfile(dep / notice, output / f'tomy-{dep.name}-{notice}.txt')
with np.load(args.voices, allow_pickle=False) as bank:
    style = np.asarray(bank[args.voice],dtype='<f4').reshape((-1,256))
    style.tofile(output/'tomy-style-v1.bin')
(output/'tomy-voice-v1.json').write_text(json.dumps({
    'vocab': json.loads(args.vocab.read_text()) if args.vocab else DEFAULT_VOCAB,
    'model': sha256(args.model.read_bytes()).hexdigest(),
    'style': sha256((output/'tomy-style-v1.bin').read_bytes()).hexdigest(),
}))
