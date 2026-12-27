"""Hermes loads this hook and desktop/plugin.js as one Tide package."""

from importlib import import_module


def register(ctx):
    # Keep the original Git subfolder installable and share its implementation.
    media = import_module(".desktop-media-hint", __name__)
    media.register_media_hint(ctx, bundled=True)
