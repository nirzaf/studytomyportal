"""Check the same incremental scope as BasedPyright. Never write source files."""

import subprocess
import sys
import tomllib
from pathlib import Path


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    with (root / "pyproject.toml").open("rb") as config:
        files = tomllib.load(config)["tool"]["basedpyright"]["include"]
    if not files:
        raise ValueError("The progressive API check needs at least one source file.")
    return subprocess.run(
        [sys.executable, "-m", "ruff", "format", "--check", *files], cwd=root
    ).returncode


if __name__ == "__main__":
    sys.exit(main())
