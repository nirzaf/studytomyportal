"""Keep LearnHouse instance check-ins out of the Studytomy runtime."""

from pathlib import Path


def test_learnhouse_instance_checkin_is_absent_from_api_runtime():
    source_root = Path(__file__).parents[2]
    forbidden_runtime_markers = (
        ".".join(("pixel", "learnhouse", "app")),
        "src.services.telemetry." + "checkin",
        "start_" + "checkin",
    )

    runtime_files = (
        path
        for path in source_root.rglob("*.py")
        if "tests" not in path.relative_to(source_root).parts
    )
    violations = [
        f"{path.relative_to(source_root)}: {marker}"
        for path in runtime_files
        for marker in forbidden_runtime_markers
        if marker in path.read_text(encoding="utf-8")
    ]

    assert not violations, "LearnHouse instance check-in found in API runtime: " + "; ".join(
        violations
    )
