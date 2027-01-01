"""Offline comparison only. No learner input or voice cloning."""
import json
import subprocess as sp
import time
import wave
from pathlib import Path

ROOT = Path(__file__).parent
DESIGN = "A youthful adult British English voice, clear, warm and curious, gently playful with crisp pronunciation."
SAMPLES = json.loads((ROOT / "samples.json").read_text())


def render(voice, text, path):
    if voice == "bf_emma":
        import onnxruntime as rt
        import numpy as np
        from kokoro_onnx import Kokoro
        opts = rt.SessionOptions()
        opts.intra_op_num_threads = 3
        opts.inter_op_num_threads = 1
        session = rt.InferenceSession("/models/kokoro-v1.0.int8.onnx", opts, providers=["CPUExecutionProvider"])
        synth = Kokoro.from_session(session, "/models/voices-v1.0.bin")
        pcm, rate = synth.create(text, voice=voice, speed=0.9, lang="en-gb")
        if not np.isfinite(pcm).all() or np.max(np.abs(pcm)) > 1:
            raise ValueError("Bad waveform")
        with wave.open(str(path), "wb") as out:
            out.setparams((1, 2, rate, 0, "NONE", "NONE"))
            out.writeframes((pcm * 32767).astype("<i2").tobytes())
        return
    if voice == "design":
        mode, controls = "vdes", ["--request-option", "instruct=" + DESIGN]
    elif voice in ("UK_Charlotte", "UK_George"):
        mode, controls = "tts", ["--request-option", "template_name=ip", "--request-option", "voice_id=" + voice]
    else:
        raise ValueError("Unapproved voice")
    sp.run(["audiocpp_cli", "--family", "ming3_tts", "--task", mode, "--backend", "cpu",
            "--threads", "3", "--model", "/models/ming.gguf", "--request-option", "language=en",
            "--request-option", "seed=1895", *controls, "--text", text, "--out", str(path)], check=True, timeout=240)


if __name__ == "__main__":
    import sys
    if len(sys.argv) == 4:
        render(sys.argv[1], SAMPLES[int(sys.argv[2])], Path(sys.argv[3]))
    else:
        for i, sentence in enumerate(SAMPLES):
            for v in ("bf_emma", "UK_Charlotte", "UK_George", "design"):
                dest = Path(f"/state/{v}-{i}.wav")
                if dest.exists():
                    continue
                tmp = dest.with_suffix(".part.wav")
                start = time.monotonic()
                result = sp.run(["/usr/bin/time", "-f", "%M %U %S", "-o", "/state/time", sys.executable, __file__, v, str(i), str(tmp)])
                if result.returncode:
                    print("failed", v, i, flush=True)
                    continue
                with wave.open(str(tmp)) as f:
                    seconds = f.getnframes() / f.getframerate()
                tmp.replace(dest)
                print(v, i, round(seconds, 3), round(time.monotonic()-start, 3), Path("/state/time").read_text().strip(), flush=True)
