# Inline media for resumed chats

**Tide 0.2.0 and later includes this automatically.** Use these instructions only if you want the media guidance on its own. If you already have this plugin and install Tide, the two coordinate to give the model a single reminder.

When you open a terminal chat in Hermes Desktop, the model can still think it's replying in a terminal. This agent plugin reminds it how to display local images and videos in Desktop. It works with any skin.

## Install

Choose one method per Hermes profile.

**Terminal** — Run this in the profile you use with Desktop.

```sh
hermes plugins install austindanson1/tide-for-hermes/desktop-media-hint --enable
```

**Desktop** — Open **Capabilities → Plugins → Install from Git**. Paste the full folder URL below, select **Review repository**, then install and enable `desktop-media-hint`.

```text
https://github.com/austindanson1/tide-for-hermes/tree/main/desktop-media-hint
```

**ZIP** — [Download the ZIP](https://github.com/austindanson1/tide-for-hermes/archive/refs/heads/main.zip). Unzip it and copy just the `desktop-media-hint` folder into the profile's `plugins` folder. For a fresh default profile the file should be at `~/.hermes/plugins/desktop-media-hint/plugin.yaml`. Run `hermes plugins enable desktop-media-hint`.

## Check it

Resume a CLI or TUI chat in Desktop. Ask Hermes to show an existing local image or MP4 inline. A new reply should display the image or player. If the model still gives you paths, ask it to print each file on its own line using `MEDIA:/absolute/path.ext` or `MEDIA:"/path with spaces/file.ext"`.

The plugin adds a formatting hint on direct Desktop turns only. The model still has to follow it, and Desktop needs access to the file. Earlier replies stay as written. The plugin reads no media, grants no tools and leaves terminal replies alone. On versions of Hermes without current client information the hint stays off.

To disable this standalone copy, run `hermes plugins disable desktop-media-hint`. The full Tide package takes over the reminder if its agent component is enabled.
