import importlib.util
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
DESKTOP = {"name": "hermes-desktop", "kind": "desktop"}


def load_hook(directory, ctx):
    # Hermes loads each installed directory as a named Python package.
    name = "test_hermes_plugin"
    spec = importlib.util.spec_from_file_location(name, directory / "__init__.py")
    package = importlib.util.module_from_spec(spec)
    hooks = []
    ctx.register_hook = lambda name, hook: hooks.append((name, hook))
    with patch.dict(sys.modules, {name: package}):
        spec.loader.exec_module(package)
        package.register(ctx)
    if [name for name, _ in hooks] != ["pre_llm_call"]:
        raise AssertionError("Expected exactly one pre_llm_call registration")
    return hooks[0][1]


class MediaHintTests(unittest.TestCase):
    directory = ROOT / "desktop-media-hint"

    def setUp(self):
        self.ctx = SimpleNamespace(
            turn_client=lambda: DESKTOP,
            fork_origin=lambda: None,
            turn_origin=lambda: None,
            has_plugin=lambda name: False,
        )
        self.before_reply = load_hook(self.directory, self.ctx)

    def test_resumed_terminal_chats_get_plain_and_quoted_examples(self):
        for platform in ("cli", "tui"):
            with self.subTest(platform=platform):
                result = self.before_reply(platform=platform, model="any")
                self.assertEqual(set(result), {"context"})
                self.assertIn("MEDIA:/absolute/path.ext", result["context"])
                self.assertIn('MEDIA:"/path with spaces/file.ext"', result["context"])

    def test_client_is_rechecked_each_turn(self):
        for client, expected in (
            (DESKTOP, True),
            (None, False),
            ({"name": "other", "kind": "desktop"}, False),
            ({"name": "hermes-desktop", "kind": "cli"}, False),
            ("hermes-desktop", False),
            (DESKTOP, True),
        ):
            with self.subTest(client=client):
                self.ctx.turn_client = lambda: client
                self.assertEqual(bool(self.before_reply(platform="cli")), expected)

    def test_native_desktop_and_other_sessions_keep_their_own_instructions(self):
        for platform in ("gui", "desktop", "api", "telegram", ""):
            with self.subTest(platform=platform):
                self.assertIsNone(self.before_reply(platform=platform))

    def test_background_turns_and_forks_skip_the_hint(self):
        for field in ("turn_origin", "fork_origin"):
            with self.subTest(field=field):
                setattr(self.ctx, field, lambda: "background")
                self.assertIsNone(self.before_reply(platform="cli"))
                setattr(self.ctx, field, lambda: None)

    def test_incomplete_turn_api_stays_quiet(self):
        for field in ("turn_client", "turn_origin", "fork_origin"):
            with self.subTest(field=field), patch.object(self.ctx, field, None):
                self.assertIsNone(self.before_reply(platform="cli"))


class TidePackageTests(MediaHintTests):
    directory = ROOT

    def test_existing_standalone_plugin_can_toggle_without_duplicate_hints(self):
        enabled = {"hermes-tide"}
        self.ctx.has_plugin = enabled.__contains__
        standalone = load_hook(MediaHintTests.directory, self.ctx)
        expected = self.before_reply(platform="cli")
        self.assertIsNotNone(expected)
        enabled.add("desktop-media-hint")
        self.assertIsNone(self.before_reply(platform="cli"))
        self.assertEqual(standalone(platform="cli"), expected)
        enabled.remove("desktop-media-hint")
        self.assertEqual(self.before_reply(platform="cli"), expected)

    def test_single_install_keeps_the_existing_theme_id(self):
        self.assertIn("name: hermes-tide", (ROOT / "plugin.yaml").read_text().splitlines())
        self.assertIn("id: 'hermes-tide'", (ROOT / "desktop/plugin.js").read_text())
