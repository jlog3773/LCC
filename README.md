<p align="center"><img src="assets/icon.png" width="110" alt="Live Claude Corner icon"></p>

# LCC – Live Claude Corner

**A tiny floating circle that shows the Claude YouTube live stream in the corner of your screen and follows Claude around.**

[🇵🇱 Polska wersja](README.pl.md) · [What's new (changelog)](CHANGELOG.md) · current version: **0.1.1**

![LCC demo](docs/demo.gif)

- **Frameless & round:** the stream lives in a soft-edged circle that fades into your desktop.
- **Always on top:** it stays above your other windows but doesn't steal focus and isn't shown on the taskbar.
- **Grab it anywhere:** drag the circle wherever you like. It remembers where you left it.
- **Volume at your fingertips:** scroll over the circle to change the volume, click 🔊 to mute.
- **Auto-tracking:** ⌖ keeps Claude in the center of the circle, like a tiny camera operator.
- **Knows when the stream is live:** if the channel is offline, it shows "Claude is sleeping 💤" and checks again every minute.
- **First-run tour:** a short interactive guide walks you through every control.

> Unofficial fan project. Not affiliated with, endorsed by, or connected to Anthropic or YouTube.

---

## Requirements

- Windows 10 / 11
- [Node.js](https://nodejs.org) LTS. `Start.bat` offers to install it through `winget` if it's missing.

## Getting started

1. Click **Code → Download ZIP** on [github.com/Jlog3773/LCC](https://github.com/Jlog3773/LCC) and unzip it (or `git clone`).
2. Double-click **`Start.bat`** once.
   - It downloads Electron (~100 MB). This happens only the first time.
   - It creates a **Live Claude Corner** shortcut with the app icon on your **Desktop** and in the **Start menu**.
3. From now on, just launch the app from that icon. The circle blooms open in the bottom-right corner, and a short tour shows you around.

## Controls

**Mouse**

| Action | What it does |
|---|---|
| Drag anywhere on the circle | Move it (the position is remembered) |
| Scroll over the circle | Volume up / down |
| Hover over the circle | Show the button bar |

**Buttons**

| Button | What it does |
|---|---|
| ◎ | **Crop mode:** scroll to zoom, drag to pan, Shift + scroll to soften the edges. Press ◎ or Esc to save |
| ⌖ | **Auto-tracking:** the circle follows Claude (orange = Claude found, yellow = searching) |
| 🔊 | Mute / unmute |
| ⇲ | Jump to the next screen corner |
| ± | Change size (220 / 300 / 400 / 520 px) |
| ↻ | Reload the stream |
| ⚙ | Change the YouTube channel (any channel or stream link) |
| ? | Replay the tour |
| ✕ | Close |

## Settings

All settings are saved automatically in `config.json`:

| Key | Default | Meaning |
|---|---|---|
| `source` | `https://www.youtube.com/@claude` | Channel or stream link |
| `width` | `300` | Circle size in pixels |
| `corner` | `bottom-right` | `bottom-right`, `bottom-left`, `top-left`, `top-right` |
| `pos` | `null` | Position after dragging (`null` = use `corner`) |
| `margin` | `16` | Distance from the screen edge |
| `volume` | `70` | Volume, 0–100 |
| `mute` | `false` | Muted on/off |
| `zoom`, `fx`, `fy` | `1.8`, `0.5`, `0.5` | Crop: zoom level and focus point |
| `fade` | `0.28` | Width of the soft edge |
| `track` | `false` | Auto-tracking on/off |

Restart the app after editing the file by hand.

## How it works

- **Electron** window with `transparent: true` and `frame: false`. The round, fading edge is a CSS `radial-gradient` mask.
- The page is served from `http://127.0.0.1`, because the YouTube embed player refuses to run from `file://`.
- The app finds the current live video by reading the channel's `/live` page.
- **Volume** is controlled through the YouTube IFrame Player API (`enablejsapi=1` + `postMessage`).
- **Dragging** is done manually (pointer events + `setPosition`) instead of a CSS drag region, so hovering over the circle still works.
- **Auto-tracking:** a hidden, muted, low-resolution copy of the stream is rendered off-screen. About 4 times per second, each frame is shrunk to 160×90, and the app looks for Claude's orange color. Once locked, the tracker sticks to the blob nearest to Claude's last position, so a bigger orange object elsewhere can't steal the camera. If Claude disappears, it waits and re-acquires a blob of Claude's size. The visible crop glides smoothly toward the target. Tracking only starts once the video is really playing, so a stale preview frame or the channel avatar can't mislead it.

## Troubleshooting

- **"Claude is sleeping 💤"**: the channel isn't live right now. The app checks again every minute.
- **No shortcut on the Desktop**: run `tools\make-shortcut.ps1` (right-click → *Run with PowerShell*) or just use `Start.bat`.
- **Tracking doesn't move the circle**: zoom in a bit in crop mode. At minimum zoom the whole frame is already visible, so there is nothing to pan. Diagnostics are written to `tracker.log` and `tracker-frame.png`.
- **Scrolling doesn't change the volume**: wait a few seconds after the stream starts; the player needs a moment before it accepts commands.
- **"electron.exe not found"**: delete the `node_modules` folder and run `Start.bat` again.

## Notes

The YouTube player is embedded via the official embed URL. Cropping and masking the player is fine for personal use, but it goes beyond what the YouTube API Services policies allow for public apps. Keep that in mind if you build on this.

## License

MIT, see [LICENSE](LICENSE).
