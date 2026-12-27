"""No access to the user's checkout or running Desktop. Use temporary Git fixtures."""

import importlib.util
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1] / "macos/tide_dock.py"
spec = importlib.util.spec_from_file_location("tide_dock", SCRIPT)
dock = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dock)
STOCK = """#!/bin/bash
add_warning() { echo "warning $1"; }
publish_stage() { :; }
finish() { :; }
trap finish EXIT
# ONE brace group, parsed before --keep-stash
{
LEGACY_INSTALL=0
APP_REBUILD_FAILED=0
UPDATE_COMMITTED=1
CODE=0
FINAL_CODE=0
DONE_NOTE=""
""" + dock.END


def fixture(root, raw):
    # Reconstruct just the original hunk lines. No Hermes checkout or download required.
    for diff in raw.decode().split("diff --git ")[1:]:
        path = diff.split(" ", 1)[0][2:]
        if not re.fullmatch(r"apps/desktop/[\w/-]+(\.test)?\.tsx?", path):
            raise AssertionError(f"Unexpected patch path {path}")
        if "--- /dev/null" in diff:
            continue
        lines = []
        for line in diff.splitlines(keepends=True):
            if line.startswith("@@"):
                start = int(re.match(r"@@ -(\d+)", line)[1])
                lines.extend(["// unchanged\n"] * (start - 1 - len(lines)))
            elif line.startswith((" ", "-")) and not line.startswith("--- "):
                lines.append(line[1:])
        target = root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text("".join(lines))


class PayloadTests(unittest.TestCase):
    def test_hashes_and_paths(self):
        files = dock.read_payload()
        for name in dock.PATCHES:
            paths = re.findall(rb"^diff --git a/(\S+) b/(\S+)$", files[name], re.M)
            self.assertEqual(len(paths), 6)
            for before, after in paths:
                self.assertEqual(before, after)
                self.assertTrue(before.startswith(b"apps/desktop/"))
                self.assertNotIn(b"..", before)

    def test_tamper_rejected(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(dock, "HERE", Path(tmp)):
            (Path(tmp) / "tide_dock.py").write_bytes(SCRIPT.read_bytes())
            (Path(tmp) / "current.patch").write_bytes(b"tampered")
            with self.assertRaisesRegex(RuntimeError, "Changed payload"):
                dock.read_payload()


@unittest.skipUnless(sys.platform == "darwin" and os.getuid() != 0, "macOS installer integration")
class MacTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        home = Path(tmp.name).resolve()
        (home / "Library/Application Support").mkdir(parents=True)
        self.root = home / "Hermes with spaces"
        self.updater = self.root / dock.HANDOFF
        self.updater.parent.mkdir(parents=True)
        self.updater.write_text(STOCK)
        self.updater.chmod(0o755)
        (self.root / "pm").mkdir()
        bin_dir = self.root / ".hermes/bin"
        bin_dir.mkdir(parents=True)
        (bin_dir / "hermes").touch()
        self.files = dock.read_payload()
        self.pin = dock.sha(self.files["tide_dock.py"])
        self.dist = self.root / "apps/desktop/release/mac/Hermes.app/Contents/Resources/app.asar.unpacked/dist"
        (self.dist / "assets").mkdir(parents=True)
        (self.dist.parents[1] / "install-stamp.json").write_text('{"source":"local","updateMechanism":"self"}')
        self.build(False)
        for thing in (
            patch.dict(os.environ, {"HOME": str(home), "GIT_CONFIG_GLOBAL": "/dev/null"}),
            patch.object(dock, "check_closed"),
            patch.object(dock, "rebuild", side_effect=lambda root: self.build(dock.source_state(root, self.files)[1])),
        ):
            thing.start()
            self.addCleanup(thing.stop)
        self.git("init", "-q")
        self.git("add", dock.HANDOFF)
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                 "-c", "commit.gpgsign=false", "commit", "-qm", "Test updater")

    def git(self, *args):
        subprocess.run(["/usr/bin/git", *args], cwd=self.root, check=True)

    def build(self, enabled):
        (self.dist / "electron-main.mjs").write_text('replyId && dock.bounce("informational")' if enabled else "")
        (self.dist / "assets/view.js").write_text("replyId" if enabled else "")

    def test_split_main_bundle_requires_a_renderer(self):
        self.build(True)
        main = self.dist / "electron-main.mjs"
        main.rename(self.dist / "electron-chunk-main-ABC.mjs")
        main.write_bytes(b"")
        self.assertTrue(dock.has_cue(self.root))
        (self.dist / "assets/view.js").write_bytes(b"")
        self.assertFalse(dock.has_cue(self.root))

    def test_current_round_trip(self):
        self.round_trip("current.patch")

    def test_classic_round_trip(self):
        self.round_trip("classic.patch")

    def round_trip(self, name):
        fixture(self.root, self.files[name])
        other = self.root / "unrelated.md"
        other.write_text("preserve this")
        self.assertEqual(dock.run(self.root, "install"), 0)
        self.assertEqual(dock.run(self.root, "install"), 0)
        self.assertEqual(dock.run(self.root, "status"), 0)
        self.assertEqual(dock.rebuild.call_count, 1)
        self.assertEqual(self.updater.read_text().count(dock.START), 1)
        self.assertTrue(os.access(self.updater, os.X_OK))
        self.assertEqual(dock.run(self.root, "remove"), 0)
        self.assertEqual(dock.run(self.root, "remove"), 0)
        self.assertEqual(self.updater.read_text(), STOCK)
        self.assertEqual(dock.source_state(self.root, self.files), (name, False))
        self.assertEqual(other.read_text(), "preserve this")

    def test_failed_rebuild_restores_originals(self):
        fixture(self.root, self.files["current.patch"])
        dock.rebuild.side_effect = RuntimeError("failed to build")
        with self.assertRaisesRegex(RuntimeError, "failed to build"):
            dock.run(self.root, "install")
        self.assertEqual(self.updater.read_text(), STOCK)
        self.assertFalse(dock.source_state(self.root, self.files)[1])

    def test_busy_or_unsupported_install_fails_before_write(self):
        with self.assertRaisesRegex(RuntimeError, "Unknown or partially"):
            dock.run(self.root, "install")
        fixture(self.root, self.files["current.patch"])
        dock.check_closed.side_effect = RuntimeError("busy")
        with self.assertRaisesRegex(RuntimeError, "busy"):
            dock.run(self.root, "install")
        self.assertEqual(self.updater.read_text(), STOCK)
        self.assertFalse(dock.source_state(self.root, self.files)[1])

    def test_preserves_modified_updater(self):
        self.updater.write_text("# my changes\n" + STOCK)
        with self.assertRaisesRegex(RuntimeError, "other edits"):
            dock.run(self.root, "install")
        self.assertEqual(self.updater.read_text(), "# my changes\n" + STOCK)

    def test_no_linked_updater(self):
        original = self.updater.rename(self.root / "other")
        self.updater.symlink_to(original)
        with self.assertRaisesRegex(RuntimeError, "linked Desktop updater"):
            dock.run(self.root, "install")

    def test_handoff_survives_replacement_and_does_not_run_after_failure(self):
        fixture(self.root, self.files["current.patch"])
        dock.run(self.root, "install")
        env = dict(os.environ, INSTALL_ROOT=str(self.root), LOG=str(self.root / "log"))
        def simulate(code):
            return subprocess.check_output(["/bin/bash", "-uc", self.updater.read_text().replace(
                "CODE=0\nFINAL", f"CODE={code}\nFINAL")], env=env, text=True)
        self.assertNotIn("warning", simulate(0))
        self.assertIn("installed", (self.root / "log").read_text())
        (self.root / "log").unlink()
        helper = Path.home() / "Library/Application Support/Tide/Dock" / self.pin / "tide_dock.py"
        helper.write_text("raise Exception('executed')")
        self.assertNotIn("warning", simulate(1))
        self.assertFalse((self.root / "log").exists())
        self.assertIn("warning tide-dock", simulate(0))
        self.assertNotIn("executed", (self.root / "log").read_text())
