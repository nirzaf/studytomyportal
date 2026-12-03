"""Event-aware idle polling for Redis consumers.

Adapted from LearnHouse #1394 (AGPL-3.0).
"""

import asyncio


class IdleBackoff:
    def __init__(self, base: float, maximum: float = 30) -> None:
        self._loop = asyncio.get_running_loop()
        self._wake = asyncio.Event()
        self._base = base
        self._maximum = max(base, maximum)
        self._delay = base

    def found(self) -> None:
        self._delay = self._base

    def wake(self) -> None:
        # Enqueue can run in a thread or during shutdown.
        try:
            self._loop.call_soon_threadsafe(self._wake.set)
        except RuntimeError:
            pass

    async def idle(self, *, until_due: float | None = None) -> None:
        delay = self._delay if until_due is None else min(self._delay, max(0, until_due))
        try:
            if not self._wake.is_set():
                await asyncio.wait_for(self._wake.wait(), timeout=delay)
        except TimeoutError:
            self._delay = min(self._delay * 2, self._maximum)
        else:
            self._wake.clear()
            self.found()
