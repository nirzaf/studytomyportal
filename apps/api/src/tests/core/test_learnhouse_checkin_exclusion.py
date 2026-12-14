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


async def test_api_startup_schedules_no_vendor_checkin_over_one_day(monkeypatch):
    """Exercise the real startup hook with known workers and external I/O isolated."""
    import asyncio
    import socket
    from types import SimpleNamespace
    from unittest.mock import AsyncMock, Mock

    import httpx

    from src.core.events import events

    for name in ("connect_to_db", "create_logs_dir", "check_content_directory", "auto_install", "_reconcile_packs"):
        monkeypatch.setattr(events, name, AsyncMock())
    for name in ("get_learnhouse_config", "init_logging", "run_ee_startup"):
        monkeypatch.setattr(events, name, Mock())
    monkeypatch.setattr(events, "_cleanup_task", None)
    for hook in (
        "nudges.scheduler.start_scheduler",
        "courses.drip_scheduler.start_scheduler",
        "messaging.scheduler.start_scheduler",
        "demo.scheduler.start_scheduler",
        "utils.hls_jobs.start_consumer",
        "utils.caption_jobs.start_consumer",
        "ai.rag.queue.start_consumer",
        "ai.rag.scheduler.start_scheduler",
        "studytomy.report_delivery_scheduler.start_scheduler",
        "studytomy.learning_practice_retention.start_scheduler",
        "backfill.scheduler.start_scheduler",
        "ai.llm.provider.start_provider_pool",
    ):
        monkeypatch.setattr(f"src.services.{hook}", Mock())

    cleanup = Mock()
    monkeypatch.setattr("src.services.courses.migration.migration_service.cleanup_old_temp_migrations", cleanup)
    network = Mock(side_effect=AssertionError("Unexpected outbound request at startup"))
    monkeypatch.setattr(socket.socket, "connect", network)
    monkeypatch.setattr(socket, "getaddrinfo", network)
    monkeypatch.setattr(httpx.Client, "send", network)
    monkeypatch.setattr(httpx.AsyncClient, "send", network)

    loop = asyncio.get_running_loop()
    now = loop.time()
    monkeypatch.setattr(loop, "time", lambda: now)
    queued = []
    create = loop.create_task

    def track(coro, **kwargs):
        task = create(coro, **kwargs)
        queued.append(task)
        return task

    monkeypatch.setattr(loop, "create_task", track)
    try:
        await events.startup_app(SimpleNamespace())()
        await asyncio.sleep(0)
        for _ in range(144):
            now += 600
            # Dispatch due timers, then resume their waiting coroutines.
            for _ in range(3):
                await asyncio.sleep(0)
        assert cleanup.call_count == 145
        assert queued == [events._cleanup_task]
        network.assert_not_called()
    finally:
        for task in queued:
            task.cancel()
        await asyncio.gather(*queued, return_exceptions=True)
