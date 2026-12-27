# A quieter Dock for Hermes Desktop

This optional Mac change lives in Electron. Installing the Tide theme alone leaves your Dock alone. The theme and this change work independently.

When Hermes is in the background, a completed, visible answer to a user message in the active chat can request one brief Dock bounce. The normal notification preferences and quiet period still apply. Reading the answer in another Hermes window, a stopped turn, an empty result, errors, tool activity, test notifications and approval requests do not trigger this cue. A duplicate reply is suppressed for ten minutes.

## Before you start

Use this only with a **trusted, user-owned Hermes Git checkout** with its own `.hermes/bin/hermes` launcher and one locally built, self-updating `apps/desktop/release/mac*/Hermes.app`. You need the usual Hermes build tools and Apple's Command Line Tools, including Python 3.9 or newer. The patch was tested against 0.23.5 and 1.1.1 on Apple silicon. It does not patch downloaded, managed or store builds. Do not use sudo.

Check for local modifications first. The normal Desktop updater parks local changes in a Git stash. Tide replays only its own small patch. Back up any other changes you care about independently.

## Install

Review the helper and both patches in this directory. If you already have a clone, use it. Otherwise run the following once.

```sh
git clone https://github.com/austindanson1/tide-for-hermes.git
cd tide-for-hermes
```

Finish active turns and quit **Hermes Desktop**. Leave the gateway running. From the repository root, run the following and then reopen Hermes.

```sh
/usr/bin/python3 -I -B macos/tide_dock.py install
/usr/bin/python3 -I -B macos/tide_dock.py status
```

The default checkout is `~/.hermes/hermes-agent`. For a different location, append `--root "/path/to/hermes-agent"` to each command. A healthy status reports True for source, built app and update protection.

## How it survives an update

- The helper checks both patch digests and dry-runs Git against six Desktop source and test files. It verifies the existing updater against its Git version. It refuses unknown layouts, partial patches and conflicting updater changes.
- A small step in `scripts/desktop-update/posix.sh` runs after a successful Desktop update and before Hermes reopens. The updater reads that step before replacing its own files. It checks a pinned copy of the helper under `~/Library/Application Support/Tide/Dock/`. Pulling new code into either checkout cannot silently change that copy.
- The helper checks for a running app before building. Where needed, it runs the checkout's normal `hermes desktop --force-build --build-only`, including the host's usual build dependency downloads. It checks the rebuilt app's signature and the notification and renderer code. Updates may take longer because they can require a second local build.
- No scheduler, login item, Git hook or background process is installed. Tide does not modify branches, manage stashes, change permissions on the host, suppress update failures or restart the gateway.
- On an unsupported change, check the Desktop update warning and log. An upstream rewrite can stop this protection. Use `status` after a direct `hermes update`, a reinstall, a change of release channel or a major upgrade. If needed, review the latest compatible Tide revision, quit Desktop and run `install` again. Running it twice is safe.

## Refresh or remove

To refresh a Git clone, run `git pull --ff-only`, review changes and run `install` again. The skin's own update command does not replace the pinned helper.

To remove the Dock fix, quit Desktop, then run the following from the Tide checkout. This reverses the exact patch, removes the updater step and rebuilds when necessary. It leaves unrelated edits and the skin alone.

```sh
/usr/bin/python3 -I -B macos/tide_dock.py remove
```

If you have no remaining protected Hermes installs, you may delete just the inert copies under `~/Library/Application Support/Tide/Dock/`. They contain the installer and source patches, with no chat data or preferences.
