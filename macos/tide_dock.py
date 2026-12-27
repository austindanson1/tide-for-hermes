#!/usr/bin/env python3
"""Optional reply-only Dock cue for a user-owned Hermes Desktop source install."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
PATCHES = {
    "current.patch": "1d6931166488175f0f05038c78557998fe52ca933d8411b51745e294a927df7c",
    "classic.patch": "f8938c64f8c09016be356131cf24787924df39a205805ce19d8cf32b24c6dcf0",
}
HANDOFF = "scripts/desktop-update/posix.sh"
END = 'exit "$FINAL_CODE"\n}\n'
START = "# Begin Tide reply cue"
# The entire compound command is parsed before Hermes parks the local diff.
# Keep exit status, receipts, restart and all existing warnings with Hermes.
BLOCK = r'''# Begin Tide reply cue
if [ "$CODE" -eq 0 ] && [ "$UPDATE_COMMITTED" -eq 1 ] && [ "$APP_REBUILD_FAILED" -eq 0 ] &&
   [ "$LEGACY_INSTALL" -eq 0 ] && [ "$(uname)" = Darwin ]; then
  publish_stage "Checking Tide reply cue"
  tide_pin="@PIN@"
  tide_helper="$HOME/Library/Application Support/Tide/Dock/$tide_pin/tide_dock.py"
  if ! (
    trap - TERM
    digest="$(/usr/bin/shasum -a 256 < "$tide_helper")" || exit 1
    [ "${digest%% *}" = "$tide_pin" ] || exit 1
    exec /usr/bin/python3 -I -B "$tide_helper" install --root "$INSTALL_ROOT"
  ) >> "$LOG" 2>&1; then
    add_warning "tide-dock" "Tide could not verify the reply cue. See the Desktop update log."
    DONE_NOTE="${DONE_NOTE:+$DONE_NOTE }Hermes updated. Check the Tide Dock fix with tide_dock.py status."
  fi
fi
# End Tide reply cue
'''


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def git(root, *args, data=None):
    return subprocess.run(["/usr/bin/git", *args], cwd=root, input=data, capture_output=True)


def owned(path):
    info = path.lstat()
    require(info.st_uid == os.getuid() and not stat.S_ISLNK(info.st_mode)
            and not info.st_mode & 0o022, f"Expected a private, user-owned path: {path}")


def read_payload():
    files = {"tide_dock.py": (HERE / "tide_dock.py").read_bytes()}
    for name, expected in PATCHES.items():
        data = (HERE / name).read_bytes()
        require(sha(data) == expected, f"Changed payload: {name}. Reinstall from a reviewed copy.")
        files[name] = data
    return files


def pin_helper(files, pin):
    """Pin reviewed bytes outside both checkouts. A Git pull cannot change them."""
    base = Path.home() / "Library/Application Support"
    owned(base)
    for name in ("Tide", "Dock", pin):
        base = base / name
        base.mkdir(mode=0o700, exist_ok=True)
        owned(base)
    for name, data in files.items():
        target = base / name
        if not target.exists():
            with target.open("xb") as stream:
                os.fchmod(stream.fileno(), 0o600)
                stream.write(data)
        owned(target)
        require(target.read_bytes() == data, "Pinned Tide files changed. Check them before reinstalling.")


def pinned(files, pin):
    base = Path.home() / "Library/Application Support/Tide/Dock" / pin
    return all((base / name).is_file() and not (base / name).is_symlink()
               and (base / name).read_bytes() == data for name, data in files.items())


def source_state(root, files):
    # Forward and reverse dry runs cover all six files, including the tests.
    for name in PATCHES:
        for applied in (True, False):
            flags = ["--reverse"] if applied else []
            if git(root, "apply", "--check", *flags, "-", data=files[name]).returncode == 0:
                return name, applied
    raise RuntimeError("Unknown or partially changed Desktop files. Check for a compatible Tide release.")


def handoff(root, pin):
    path = root / HANDOFF
    require(path.resolve() == path, "Refusing a linked Desktop updater.")
    owned(path)
    before = path.read_text(encoding="utf-8")
    clean = git(root, "show", "HEAD:" + HANDOFF)
    require(clean.returncode == 0, "Missing upstream Desktop updater.")
    original = clean.stdout.decode()
    require(original.endswith(END) and all(s in original for s in (
        "ONE brace group", "--keep-stash", "UPDATE_COMMITTED=1", "APP_REBUILD_FAILED=0",
        "add_warning()", "publish_stage()", "LEGACY_INSTALL=0", "trap finish EXIT",
    )) and START not in original, "Unsupported Desktop updater. No change made.")
    prefix = original[:-len(END)]
    if before != original:
        # Only replace an intact previous version of our own block.
        old = re.search(r'^  tide_pin="([0-9a-f]{64})"$', before, re.M)
        require(old and before == prefix + BLOCK.replace("@PIN@", old[1]) + END,
                "Desktop updater has other edits. Leaving it alone.")
    installed = prefix + BLOCK.replace("@PIN@", pin) + END
    subprocess.run(["/bin/bash", "-n"], input=installed.encode(), check=True)
    return path, before, original, installed


def replace(path, expected, content):
    if expected == content:
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        temp = Path(stream.name)
        try:
            stream.write(content.encode())
            stream.flush()
            os.fchmod(stream.fileno(), stat.S_IMODE(path.stat().st_mode))
            require(path.read_bytes() == expected.encode(), "Updater changed during installation.")
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)


def resources(root):
    release = root / "apps/desktop/release"
    matches = list(release.glob("mac*/Hermes.app/Contents/Resources"))
    require(len(matches) == 1, "Expected a single local Hermes.app in apps/desktop/release/mac*.")
    bundle = matches[0]
    require(bundle == bundle.resolve(), "Refusing a linked app.")
    stamp = json.loads((bundle / "install-stamp.json").read_text())
    require(stamp.get("source") == "local" and stamp.get("updateMechanism") == "self",
            "Only local self-updating source builds are supported.")
    return bundle


def has_cue(root):
    dist = resources(root) / "app.asar.unpacked/dist"
    # Newer Desktop builds put the notification broker in a hashed main chunk.
    for entry in (dist / "electron-main.mjs", *dist.glob("electron-chunk-*.mjs")):
        code = entry.read_bytes()
        if b"replyId" in code and re.search(rb"""\.bounce\(['"]informational['"]\)""", code):
            return any(b"replyId" in item.read_bytes() for item in (dist / "assets").glob("*.js"))
    return False


def check_closed():
    processes = subprocess.check_output(["/bin/ps", "-A", "-o", "comm="], text=True)
    require(not any(line.rstrip().endswith("/Contents/MacOS/Hermes") for line in processes.splitlines()),
            "Quit Hermes Desktop before rebuilding. You can keep your gateway running.")


def rebuild(root):
    launcher = root / ".hermes/bin/hermes"
    version = subprocess.check_output([str(launcher), "--version"], cwd=root, text=True, timeout=60)
    require(any(Path(s.split(": ", 1)[1]).resolve() == root for s in version.splitlines()
                if s.startswith("Install directory: ")), "Hermes launcher targets another checkout.")
    check_closed()
    subprocess.run([str(launcher), "desktop", "--force-build", "--build-only"], cwd=root, check=True)
    subprocess.run(["/usr/bin/codesign", "--verify", "--deep", "--strict", str(resources(root).parents[1])],
                   check=True)


def change_source(root, patch, enabled):
    flags = [] if enabled else ["--reverse"]
    result = git(root, "apply", *flags, "-", data=patch)
    require(result.returncode == 0, "Source patch refused. Inspect the Desktop checkout.")


def run(root, action):
    require(sys.platform == "darwin" and os.getuid() != 0, "Run as your normal macOS user.")
    require(not any(k in os.environ for k in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE")),
            "Unset Git checkout overrides first.")
    root = root.expanduser().resolve(strict=True)
    owned(root)
    top = git(root, "rev-parse", "--show-toplevel")
    require(top.returncode == 0 and Path(os.fsdecode(top.stdout.rstrip())).resolve() == root
            and (root / "pm").is_dir() and (root / ".hermes/bin/hermes").is_file(),
            "Use --root with a trusted, managed Hermes source checkout.")
    files = read_payload()
    pin = sha(files["tide_dock.py"])
    path, before, original, installed = handoff(root, pin)
    name, applied = source_state(root, files)
    active = has_cue(root)
    if action == "status":
        ready = before == installed and pinned(files, pin)
        print(f"Source ({name}): {applied} | Built app: {active} | Update protection: {ready}")
        return 0 if applied and active and ready else 1

    enable = action == "install"
    after = installed if enable else original
    if enable != active:
        check_closed()
    if enable:
        pin_helper(files, pin)
    if enable != applied:
        change_source(root, files[name], enable)
    try:
        replace(path, before, after)
        if enable != active:
            rebuild(root)
        require(has_cue(root) == enable, "Built app does not match the requested state.")
    except BaseException:
        # Never reset the checkout, replay someone's stash or touch the gateway.
        try:
            if path.read_bytes() == after.encode():
                replace(path, after, before)
        finally:
            if enable != applied:
                change_source(root, files[name], applied)
        raise
    print("Tide reply cue and Desktop update protection " + ("installed." if enable else "removed."))
    return 0


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("action", choices=("install", "status", "remove"))
    cli.add_argument("--root", type=Path, default=Path.home() / ".hermes/hermes-agent")
    args = cli.parse_args()
    try:
        return run(args.root, args.action)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
        print(f"Tide: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
