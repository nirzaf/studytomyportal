# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["kokoro-onnx==0.7.0"]
# ///
"""Regenerate the two sites' fixed Tomy clips from local voice files, offline."""

import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
import onnxruntime as rt
from kokoro_onnx import Kokoro

APPS = Path(__file__).resolve().parents[1] / "apps"
RATE = 24000
READ_LINES = """
import { welcome, clues, challengeHints } from './components/Studytomy/Tomy/lines'
import { QUESTIONS } from './components/Playground/visual-practice/questions'
console.log(JSON.stringify({
  welcome: Object.values(welcome),
  clues: Object.values(clues),
  check: [...Object.values(challengeHints).flat(),
    ...Object.values(QUESTIONS).flat().flatMap(q => [q.ask, ...q.options.map(o => o.says)])],
}))
"""


def spoken(line):
    for token, words in [
        ("Tomy", "Tommy"), ("___", " blank "), ("1/2", "one half"),
        ("1/3", "one third"), ("1/4", "one quarter"), ("+", " plus "), ("’", "'"),
    ]:
        line = line.replace(token, words)
    return line


def record(model):
    groups = json.loads(subprocess.check_output(
        ["bun", "--no-env-file", "-e", READ_LINES], cwd=APPS / "web",
    ))
    options = rt.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    session = rt.InferenceSession(str(model / "kokoro-v1.0.int8.onnx"), sess_options=options,
                                  providers=["CPUExecutionProvider"])
    voice = Kokoro.from_session(session, str(model / "voices-v1.0.bin"))
    index = [
        "// Offsets in seconds for the fixed British English narration. No per-answer audio requests.",
        "export const recordings = new Map<string, readonly [string, number, number]>([",
    ]
    with TemporaryDirectory() as temp:
        for group, lines in groups.items():
            samples = []
            cursor = 0
            for line in lines:
                data, rate = voice.create(spoken(line), voice="bf_emma", speed=0.9, lang="en-gb")
                if rate != RATE or not np.isfinite(data).all() or np.max(np.abs(data)) <= 0.02:
                    raise ValueError(f"Invalid clip in {group} at sample {cursor}")
                key = json.dumps(line, ensure_ascii=False)
                index.append(f'  [{key}, ["{group}", {cursor/RATE:.4f}, {len(data)/RATE + 0.1:.4f}]],')
                samples.extend([data, np.zeros(9000, dtype="float32")])
                cursor += len(data) + 9000
            output = Path(temp) / f"tomy-{group}-v1.mp3"
            subprocess.run([
                "ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                "-af", "loudnorm=I=-19:TP=-2:LRA=7", "-ar", str(RATE), "-b:a", "40k", str(output),
            ], input=np.concatenate(samples).astype("<f4").tobytes(), check=True)
            print(f"Recorded {len(lines)} {group} clips", flush=True)
        for file in Path(temp).glob("*.mp3"):
            for app in ("web", "website"):
                (APPS / app / "public" / file.name).write_bytes(file.read_bytes())
        (APPS / "web/components/Studytomy/Tomy/recordings.ts").write_text(
            "\n".join([*index, "])", ""]), encoding="utf-8",
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_directory", type=Path)
    record(parser.parse_args().model_directory)
