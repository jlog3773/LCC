# LCC – Live Claude Corner

**A tiny floating circle that shows the Claude YouTube live stream in the corner of your screen and follows Claude around.**

[🇵🇱 Polska wersja](README.pl.md)

![LCC demo](docs/demo.gif)

- **Frameless & round:** the stream lives in a soft-edged circle that fades into your desktop.
- **Always on top:** it stays above your other windows but doesn't steal focus and isn't shown on the taskbar.
- **Auto-tracking:** ⌖ keeps Claude in the center of the circle, like a tiny camera operator.
- **Knows when the stream is live:** if the channel is offline, it checks again every minute.
- **First-run tour:** a short interactive guide walks you through every control.

> Unofficial fan project. Not affiliated with, endorsed by, or connected to Anthropic or YouTube.

---

## Requirements

- Windows 10 / 11
- [Node.js](https://nodejs.org) LTS. `Start.bat` offers to install it through `winget` if it's missing.

## Getting started

1. Click **Code → Download ZIP** on [github.com/Jlog3773/LCC](https://github.com/Jlog3773/LCC) and unzip it (or `git clone`).
2. Double-click **`Start.bat`**.
   - The first run downloads Electron (~100 MB). Later starts are instant.
3. The circle appears in the bottom-right corner, and a short tour shows you around.

## Controls

Hover over the circle to show the button bar.

| Button | What it does |
|---|---|
| ⠿ | Drag to move the circle anywhere |
| ◎ | **Crop mode:** scroll to zoom, drag to pan, Shift + scroll to soften the edges. Press ◎ or Esc to save |
| ⌖ | **Auto-tracking:** the circle follows Claude (orange = Claude found, yellow = searching) |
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
| `margin` | `16` | Distance from the screen edge |
| `mute` | `false` | Start the stream muted |
| `zoom`, `fx`, `fy` | `1.8`, `0.5`, `0.5` | Crop: zoom level and focus point |
| `fade` | `0.28` | Width of the soft edge |
| `track` | `false` | Auto-tracking on/off |

Restart the app after editing the file by hand.

## How it works

- **Electron** window with `transparent: true` and `frame: false`. The round, fading edge is a CSS `radial-gradient` mask.
- The page is served from `http://127.0.0.1`, because the YouTube embed player refuses to run from `file://`.
- The app finds the current live video by reading the channel's `/live` page.
- **Auto-tracking:** a hidden, muted, low-resolution copy of the stream is rendered off-screen. About 4 times per second, each frame is shrunk to 160×90, and the app looks for Claude's orange color. The largest orange blob becomes the target, and the visible crop glides smoothly toward it. Tracking only starts once the video is really playing, so a stale preview frame can't mislead it.

## Recording a demo GIF

`record.bat` starts the app and records the screen area around the circle to `recording.webm`. Recording starts after 8 s and lasts 20 s. Convert it with ffmpeg:

```bash
ffmpeg -i recording.webm -vf "fps=15,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" docs/demo.gif
```

## Troubleshooting

- **The circle stays on "Claude teraz śpi 💤"**: the channel isn't live right now. The app checks again every minute.
- **Tracking doesn't move the circle**: zoom in a bit in crop mode. At minimum zoom the whole frame is already visible, so there is nothing to pan. Diagnostics are written to `tracker.log` and `tracker-frame.png`.
- **"electron.exe not found"**: delete the `node_modules` folder and run `Start.bat` again.

## Notes

The YouTube player is embedded via the official embed URL. Cropping and masking the player is fine for personal use, but it goes beyond what the YouTube API Services policies allow for public apps. Keep that in mind if you build on this.

## License

MIT, see [LICENSE](LICENSE).
