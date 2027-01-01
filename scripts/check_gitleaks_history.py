"""Resolve owner-reviewed findings from a complete, redacted history scan."""

import hashlib
import json
import sys
from pathlib import Path


# Digest of one immutable Gitleaks fingerprint, excluding the credential value.
# The repository owner confirmed rotation of this historical signing key on 2026-11-23.
REVOKED_FINGERPRINT = "eced910c92fb423b45fb5aa8a83caa5424e8fc6d9a244197de24e875c758a52e"


# Imported Practice history: exact reviewed fingerprints, not a rule/path
# allowlist. Two educational stage labels mention a dichotomous key next
# to a game ID; the third is a local/session-storage name, not a credential.
# Current source separates the labels/IDs and names the storage key clearly.
PRACTICE_FALSE_POSITIVES = {
    "1639d55ab2c76c8b7ed37a482ee9bca453fa0d5245ce3b541ba4c396fb75f7a7",
    "f38346955866957d97f4d992b5bcfa1860325008eb59d3e83f94f6bf6c359049",
    "d949b908bedbfc3172746830e3aa6ba4f6a2372b745aacc2462114f33ebe6076",
}


def reviewed(fingerprints: list[str]) -> bool:
    digests = [hashlib.sha256(value.encode()).hexdigest() for value in fingerprints]
    return bool(digests) and len(set(digests)) == len(digests) and set(digests) <= ({REVOKED_FINGERPRINT} | PRACTICE_FALSE_POSITIVES)


def main(report_path: str) -> int:
    try:
        findings = json.loads(Path(report_path).read_text(encoding="utf-8"))
        if not isinstance(findings, list) or not findings:
            raise ValueError("A nonempty list of findings is required")
        fingerprints = [finding["Fingerprint"] for finding in findings]
        if any(not isinstance(value, str) or not value for value in fingerprints):
            raise ValueError("Every finding needs an exact fingerprint")
    except (OSError, ValueError, KeyError, TypeError):
        print("::error::History scan reported findings but its redacted report was missing or invalid.")
        return 1

    if reviewed(fingerprints):
        print("::warning::History scan findings match only the exact reviewed dispositions (rotated historical signing key or verified noncredential Practice literals). No unresolved history findings.")
        return 0

    print("::error::History scan detected findings outside the exact reviewed historical dispositions.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1]))
