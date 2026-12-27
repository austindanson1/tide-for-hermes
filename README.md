# Tide for Hermes Desktop

A rainbow for your chat list. Pin a conversation or start a new one and the colors settle back into order. Choose **Ink** after dark, **Opal** in daylight, or follow the system. The glass reacts to a press while the window stays opaque.

**One install includes the theme and inline media support.** Hermes Desktop already displays images and plays videos. Tide tells the model how to use that player when you reopen a terminal chat in Desktop.

| Ink · Dark | Opal · Light |
| --- | --- |
| [![Ink with the colored sidebar](examples/Ink.png)](examples/Ink.png) | [![Opal with a conversation open](examples/Opal.png)](examples/Opal.png) |

## Install Tide

Start with [Hermes Desktop](https://github.com/NousResearch/hermes-agent). Choose the in-app installer or Terminal. You can use the theme without the optional Mac Dock change.

1. Open **Hermes Desktop → Capabilities → Plugins → Install from Git**.
2. Paste `https://github.com/austindanson1/tide-for-hermes` and choose **Review repository**. Install the package with both the agent and desktop components enabled for your profile.
3. Open **Settings → Plugins → Tide** and choose **Use Tide**. Choose **System** for automatic light and dark switching.

The package is ready to use. If you prefer Terminal, run the following in your Hermes profile, then open Desktop. In **Capabilities → Plugins**, rescan and enable Tide's desktop component if needed.

```sh
hermes plugins install austindanson1/tide-for-hermes --enable
```

### Upgrade an existing Mac

- **Earlier skin only** — Install the full package above once. Hermes can pair the original, unmodified desktop file with the new agent component. Your Tide settings keep the same ID.
- **Already installed `desktop-media-hint`** — It can stay enabled. Tide detects it at reply time and skips the duplicate instruction. If you disable the separate plugin, Tide takes over.
- **Already installed the full package from Git** — Run `hermes plugins update hermes-tide` for future updates. Both components come from the same revision. Pulling a separate working copy only changes that checkout.

### Install from a ZIP

1. [Download the ZIP](https://github.com/austindanson1/tide-for-hermes/archive/refs/heads/main.zip) and unzip it.
2. Rename the extracted folder `hermes-tide` and place the **entire folder** in the profile's `plugins` directory. For a fresh default profile, check that `~/.hermes/plugins/hermes-tide/plugin.yaml` and `~/.hermes/plugins/hermes-tide/desktop/plugin.js` both exist. Copying only `plugin.js` leaves out the agent component.
3. Run `hermes plugins enable hermes-tide`. Open **Capabilities → Plugins**, click **Rescan**, then enable the desktop component if needed and choose **Use Tide**.

To update a ZIP install, replace the package with the new extracted folder while Hermes is closed. Keep any local edits backed up. To switch themes, choose another skin in **Appearance**.

## Optional Mac Dock fix

One brief Dock cue when a visible answer is ready in the active chat while Hermes is in the background. Approvals, errors and background work keep their usual notifications without bouncing the icon. Your notification settings still apply.

This is a separate, opt-in change for **local, self-updating macOS source builds**. The skin and media hook never run the installer. If you want it, read the [Mac setup and rollback guide](macos/README.md), quit Desktop, then run these from a trusted checkout of this repository.

```sh
/usr/bin/python3 -I -B macos/tide_dock.py install
/usr/bin/python3 -I -B macos/tide_dock.py status
```

The Desktop **Update** button will reapply the change on compatible builds. Refresh the helper with the install command after updating Tide itself. A direct CLI upgrade or a new installation can replace the update step.

## Check inline media

Open a chat that began in the CLI or TUI. Ask Hermes to show an existing local picture or MP4 inline. If the model gives you a path, ask it to print each file on a separate line in this format, without code fences.

```text
MEDIA:/absolute/path/still.jpg
MEDIA:"/absolute/path with spaces/clip.mp4"
```

The agent component adds a short instruction only on direct Desktop turns in terminal chats. It leaves new Desktop chats, terminal replies and existing messages alone. It reads no media, adds no tools and works with any model that follows the formatting instruction. Playback still requires a file Hermes can access and decode. On older gateways without current client information the hint stays off.

The [standalone installer](desktop-media-hint/README.md) is available for people who want just the media guidance.

## Make it feel the same on each Mac

| Control | Starting point | Options |
| --- | --- | --- |
| Appearance | System | System, Light, Dark |
| Track color | Studio | Soft, Studio, Vivid |
| Motion | Fluid | Off, Calm, Fluid |
| Reading width | Focused | Focused, Wide, Hermes |
| Refraction | On | Switches the reflection below the message box on or off |

Tide respects Reduce Motion. The screenshots use fictional chats. Your appearance preferences, conversations, voice setup, model settings and other plugins stay on their original machine.

## Development

Run with Node.js 20 or newer from the repository root. The build uses built-in modules. Hermes provides React and the plugin SDK.

```sh
node build.mjs
node --test test/tide.test.mjs
python3 -m unittest discover -s test -p 'test_*.py'
hermes plugins doctor --ci .
```

Rebuild only when editing the theme. Commit the rebuilt `desktop/plugin.js` with its sources. The installed plugin ID stays `hermes-tide` so settings survive upgrades. The root `__init__.py` shares the implementation in `desktop-media-hint/` with the standalone installer.

Tested on Apple silicon with Desktop 0.23.5 in Classic and a local 1.1.1 build in Portal. The theme styles parts of the host interface. After a major Hermes update, check the sidebar, composer and both appearances.


## Trust and licensing

The theme saves appearance preferences in Hermes and does not send analytics. The media hook adds a formatting hint to eligible model requests. Your chosen provider still handles those requests under your Hermes settings. Review any plugin before you enable it. The [Mac guide](macos/README.md) lists every additional operation the optional helper performs.

Tide is an independent project, unaffiliated with Nous Research. Released under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the Hermes source excerpts and host attribution.
