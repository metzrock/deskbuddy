#!/usr/bin/env python3
"""Game polling and settings, isolated from the real bridge and phone.
Run: python3 -I laptop/tests/test_game.py
"""
import os
from pathlib import Path
import sys
import tempfile
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
TEMP = tempfile.TemporaryDirectory(prefix="chip-game-")
os.environ["CHIP_CONFIG_DIR"] = os.path.join(TEMP.name, "config")
os.environ["CHIP_DATA_DIR"] = os.path.join(TEMP.name, "data")
import bridge  # noqa: E402
from platforms import base, windows  # noqa: E402


class GameTests(unittest.TestCase):
    def setUp(self):
        self.prefs = {"gameMode": "auto", "gameExes": ["Diablo IV.exe", "Overwatch.exe"]}
        self.scan = Mock(return_value={"OVERWATCH.EXE", "diablo iv.exe"})
        self.game = bridge.Game(lambda: self.prefs, self.scan)

    def snapshot(self):
        return self.game.snapshot()["game"]

    def test_first_configured_match_keeps_display_name(self):
        self.game.poll()
        self.assertTrue(self.snapshot()["on"])
        self.assertEqual(self.snapshot()["name"], "Diablo IV.exe")
        self.prefs["gameExes"].reverse()
        self.game.poll()
        self.assertEqual(self.snapshot()["name"], "Overwatch.exe")

    def test_snapshots_never_scan_and_no_grace_after_exit(self):
        self.assertFalse(self.snapshot()["on"])
        self.scan.assert_not_called()
        self.game.poll()
        for _ in range(20):
            self.assertTrue(self.snapshot()["on"])
        self.scan.assert_called_once_with()
        self.scan.return_value = set()
        self.game.poll()
        self.assertFalse(self.snapshot()["on"])
        self.assertEqual(self.snapshot()["name"], "")
        self.assertEqual(self.snapshot()["for"], 0)

    def test_manual_overrides_skip_scans_and_hide_name(self):
        self.game.poll()
        self.scan.reset_mock()
        for mode, on in (("off", False), ("on", True)):
            self.prefs["gameMode"] = mode
            self.assertEqual(self.snapshot()["on"], on)
            self.assertEqual(self.snapshot()["name"], "")
            self.game.poll()
        self.scan.assert_not_called()
        self.assertEqual(self.snapshot()["by"], "manual")

    def test_empty_list_never_matches(self):
        self.prefs["gameExes"] = []
        self.game.poll()
        self.assertFalse(self.snapshot()["on"])

    def test_removed_game_stays_off_when_auto_returns_between_scans(self):
        self.game.poll()
        self.assertTrue(self.snapshot()["on"])
        self.prefs["gameMode"] = "off"
        self.assertFalse(self.snapshot()["on"])
        self.prefs["gameExes"] = []
        self.prefs["gameMode"] = "auto"
        self.assertFalse(self.snapshot()["on"])
        self.assertEqual(self.snapshot()["name"], "")
        self.scan.assert_called_once_with()

    def test_cached_match_uses_current_case_insensitive_display_name(self):
        self.game.poll()
        self.prefs["gameExes"] = ["DIABLO IV.EXE"]
        self.assertTrue(self.snapshot()["on"])
        self.assertEqual(self.snapshot()["name"], "DIABLO IV.EXE")
        self.scan.assert_called_once_with()

    def test_removing_first_running_match_preserves_session_between_scans(self):
        with patch.object(bridge.time, "time", return_value=100):
            self.game.poll()
            self.assertEqual(self.snapshot()["name"], "Diablo IV.exe")
        self.prefs["gameExes"] = ["Overwatch.exe"]
        with patch.object(bridge.time, "time", return_value=107):
            snapshot = self.snapshot()
            self.assertTrue(snapshot["on"])
            self.assertEqual(snapshot["name"], "Overwatch.exe")
            self.assertEqual(snapshot["for"], 7)
        self.prefs["gameExes"] = []
        self.assertFalse(self.snapshot()["on"])
        self.assertEqual(self.snapshot()["name"], "")
        self.scan.assert_called_once_with()

    def test_exit_and_relaunch_between_polls_starts_a_new_session(self):
        with patch.object(bridge.time, "time", return_value=100):
            self.game.poll()
            self.assertTrue(self.snapshot()["on"])
        self.scan.return_value = set()
        with patch.object(bridge.time, "time", return_value=200):
            self.game.poll()
        self.scan.return_value = {"OVERWATCH.EXE"}
        with patch.object(bridge.time, "time", return_value=7305):
            self.game.poll()
        with patch.object(bridge.time, "time", return_value=7310):
            snapshot = self.snapshot()
        self.assertTrue(snapshot["on"])
        self.assertEqual(snapshot["name"], "Overwatch.exe")
        self.assertEqual(snapshot["for"], 5)
        self.assertEqual(self.scan.call_count, 3)

    def test_polling_remaining_match_preserves_the_session_timer(self):
        with patch.object(bridge.time, "time", return_value=100):
            self.game.poll()
        self.scan.return_value = {"overwatch.exe"}
        with patch.object(bridge.time, "time", return_value=105):
            self.game.poll()
        with patch.object(bridge.time, "time", return_value=110):
            snapshot = self.snapshot()
        self.assertTrue(snapshot["on"])
        self.assertEqual(snapshot["name"], "Overwatch.exe")
        self.assertEqual(snapshot["for"], 10)

    def test_duration_and_events(self):
        with patch.object(bridge.time, "time", return_value=100):
            self.game.poll()
            self.assertEqual(self.snapshot()["for"], 0)
        with patch.object(bridge.time, "time", return_value=107):
            self.assertEqual(self.snapshot()["for"], 7)
            self.assertTrue(self.game.event("victory"))
        self.assertFalse(self.game.event("private match text"))
        self.assertEqual(self.snapshot()["event"], {"id": 1, "kind": "victory", "at": 107})

    def test_loop_polls_then_sleeps_five_seconds(self):
        with patch.object(bridge.time, "sleep", side_effect=InterruptedError) as sleep:
            with self.assertRaises(InterruptedError):
                self.game.loop()
        sleep.assert_called_once_with(5)
        self.scan.assert_called_once_with()


class SettingsTests(unittest.TestCase):
    def test_validation(self):
        names = [None, 4, {}, "", "   ", "a/b.exe", "a\\b.exe", "a:b.exe", "bad!.exe", "game.exe\nother",
                 "game.app", "a" * 61 + ".exe", " Overwatch.exe ", "overWATCH.EXE", "Diablo IV.exe",
                 "Tom's (Game)_+-.EXE", "a" * 60 + ".exe"]
        self.assertEqual(bridge.Settings.clean("gameExes", names),
                         ["Overwatch.exe", "Diablo IV.exe", "Tom's (Game)_+-.EXE", "a" * 60 + ".exe"])
        self.assertIsNone(bridge.Settings.clean("gameExes", "game.exe"))
        self.assertEqual(bridge.Settings.clean("gameExes", []), [])

    def test_limit_after_validation_and_deduplication(self):
        names = ["bad", "first.exe", "FIRST.EXE"] + [f"game{i}.exe" for i in range(25)]
        self.assertEqual(bridge.Settings.clean("gameExes", names), ["first.exe"] + [f"game{i}.exe" for i in range(19)])

    def test_defaults_and_persistence(self):
        settings = bridge.Settings()
        self.assertEqual(settings.get()["gameExes"], ["Overwatch.exe"])
        settings.update({"gameExes": [" Diablo IV.exe ", "diablo iv.EXE", "bad"]})
        self.assertEqual(bridge.Settings().get()["gameExes"], ["Diablo IV.exe"])
        settings.update({"gameExes": []})
        self.assertEqual(bridge.Settings().get()["gameExes"], [])


class ProcessTests(unittest.TestCase):
    def test_base_is_empty(self):
        self.assertEqual(base.running_exes(), set())

    def test_windows_skips_inaccessible_processes(self):
        class Gone(Exception):
            pass

        class Denied(Exception):
            pass

        class Process:
            def __init__(self, info):
                self.value = info

            @property
            def info(self):
                if isinstance(self.value, Exception):
                    raise self.value
                return self.value

        ps = SimpleNamespace(NoSuchProcess=Gone, AccessDenied=Denied, process_iter=Mock(return_value=[
            Process({"name": "Overwatch.exe"}), Process(Gone()), Process(Denied()),
            Process({"name": None}), Process({"name": "EXPLORER.EXE"}), Process({"name": "overwatch.exe"})]))
        with patch.object(windows.psstats, "psutil_or_none", return_value=ps):
            self.assertEqual(windows.running_exes(), {"overwatch.exe", "explorer.exe"})
        ps.process_iter.assert_called_once_with(["name"])

    def test_windows_refreshes_cached_process_when_pid_is_reused(self):
        current = {42: (100, "Overwatch.exe")}
        cache = {}

        def process_iter(attrs):
            self.assertEqual(attrs, ["name"])
            for pid, (created, name) in current.items():
                if pid not in cache:
                    cache[pid] = SimpleNamespace(pid=pid, created=created, info={"name": name})
                yield cache[pid]

        process_iter.cache_clear = Mock(side_effect=cache.clear)
        ps = SimpleNamespace(process_iter=process_iter)
        prefs = {"gameMode": "auto", "gameExes": ["Overwatch.exe"]}
        game = bridge.Game(lambda: prefs, windows.running_exes)
        with patch.object(windows.psstats, "psutil_or_none", return_value=ps):
            game.poll()
            self.assertTrue(game.snapshot()["game"]["on"])
            current[42] = (200, "Notepad.exe")
            game.poll()
            self.assertFalse(game.snapshot()["game"]["on"])
            self.assertEqual(cache[42].info["name"], "Notepad.exe")
            self.assertEqual(cache[42].created, 200)
        self.assertEqual(process_iter.cache_clear.call_count, 2)

    def test_windows_supports_iterator_without_cache_clear(self):
        def process_iter(attrs):
            return [SimpleNamespace(info={"name": "Overwatch.exe"})]

        ps = SimpleNamespace(process_iter=process_iter)
        with patch.object(windows.psstats, "psutil_or_none", return_value=ps):
            self.assertEqual(windows.running_exes(), {"overwatch.exe"})

    def test_windows_missing_psutil_and_scan_failures(self):
        with patch.object(windows.psstats, "psutil_or_none", return_value=None):
            self.assertEqual(windows.running_exes(), set())
        ps = SimpleNamespace(process_iter=Mock(side_effect=RuntimeError("failed")))
        with patch.object(windows.psstats, "psutil_or_none", return_value=ps):
            self.assertEqual(windows.running_exes(), set())


if __name__ == "__main__":
    try:
        unittest.main(verbosity=0)
    finally:
        TEMP.cleanup()
