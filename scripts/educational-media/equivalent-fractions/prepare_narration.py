"""Prepare the equivalent-fractions template with local synthetic narration."""

import argparse
import re
import shutil
import subprocess
import wave
from pathlib import Path
from tempfile import TemporaryDirectory

TEMPLATE = Path(__file__).resolve().parent
CAPTIONS = "equivalent-fractions.vtt"
READING_SPEEDS = (205, 165)
TIMECODE = r"([0-9]{2}:[0-5][0-9]:[0-5][0-9]\.[0-9]{3})"
CUE = re.compile(rf"{TIMECODE} --> {TIMECODE}\n([^\n]+)")


def seconds(timecode: str) -> float:
    hours, minutes, time = timecode.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(time)


def prepare(destination: Path, voice_program: str) -> None:
    header, *blocks = (TEMPLATE / CAPTIONS).read_text(encoding="utf-8").strip().split("\n\n")
    if header != "WEBVTT" or len(blocks) != len(READING_SPEEDS):
        raise ValueError("The fractions template requires its two authored WebVTT cues")
    html = (TEMPLATE / "index.html").read_text(encoding="utf-8")
    with TemporaryDirectory(prefix="studytomy-narration-") as temporary:
        work = Path(temporary)
        clips = []
        for index, (block, speed) in enumerate(zip(blocks, READING_SPEEDS, strict=True), 1):
            cue = CUE.fullmatch(block)
            if cue is None:
                raise ValueError(f"Narration cue {index} must contain one line of text and a time range")
            start, end, speech = cue.groups()
            duration = seconds(end) - seconds(start)
            filename = f"narration-{index}.wav"
            subprocess.run(
                [voice_program, "-v", "en-gb", "-s", str(speed), "-w", str(work / filename), "--stdin"],
                input=speech, text=True, check=True, timeout=20,
            )
            with wave.open(str(work / filename), "rb") as audio:
                spoken_seconds = audio.getnframes() / audio.getframerate()
            if not 0 < spoken_seconds <= duration:
                raise ValueError(f"Narration cue {index} exceeds its {duration:g}-second caption slot")
            clips.append(
                f'  <audio id="voice-{index}" src="{filename}" data-start="{seconds(start):g}"'
                f' data-duration="{duration:g}" data-track-index="3"></audio>'
            )
        rendered_html = html.replace("</main>", "\n".join(clips) + "\n</main>", 1)
        (work / "index.html").write_text(rendered_html, encoding="utf-8")
        shutil.copyfile(TEMPLATE / CAPTIONS, work / CAPTIONS)
        shutil.copytree(work, destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New directory for the narrated composition")
    parser.add_argument("--espeak", default="espeak-ng", help="Path to the local eSpeak NG executable")
    options = parser.parse_args()
    prepare(options.destination, options.espeak)
