"""Describe Desktop's file rendering on resumed terminal chats, one turn at a time."""

_DESKTOP_FILES = (
    "This written reply is being read in Hermes Desktop. For this turn only, print each requested "
    "local image or video as a literal plain-text line: MEDIA:/absolute/path.ext. "
    "The terminal passes that text through and Desktop shows the image or video inline. "
    "Use the real path, one file per line, without bullets or backticks. "
    'For paths with spaces use MEDIA:"/path with spaces/file.ext". '
    "Leave external viewers closed unless asked."
)


def register(ctx):
    register_media_hint(ctx, bundled=False)


def register_media_hint(ctx, *, bundled):
    # The client label only selects formatting. No file access, history reads or tool grants.
    def desktop_files(*, platform="", **_):
        if platform not in ("cli", "tui"):
            return None
        current = getattr(ctx, "turn_client", None)
        client = current() if callable(current) else None
        if not isinstance(client, dict) or (client.get("name"), client.get("kind")) != ("hermes-desktop", "desktop"):
            return None
        # Older gateways may only implement part of the current-turn API.
        for name in ("fork_origin", "turn_origin"):
            origin = getattr(ctx, name, None)
            if not callable(origin) or origin():
                return None
        # Check at reply time so load order and live enable/disable don't matter.
        # Older standalone copies don't know about Tide, so let them take priority.
        active = getattr(ctx, "has_plugin", None)
        if bundled and callable(active) and active("desktop-media-hint"):
            return None
        return {"context": _DESKTOP_FILES}

    ctx.register_hook("pre_llm_call", desktop_files)
