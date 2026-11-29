# Streaming Video Speed Control (串流影片速度控制)

A lightweight Firefox extension to control video playback speed on **Disney+** and **Prime Video** using keyboard shortcuts or a toolbar popup.

一款輕量級的 Firefox 附加元件，讓你在 **Disney+** 與 **Prime Video** 上透過快捷鍵或工具列面板自由調整影片播放速度。

## Features / 功能特色

- **Speed range**: `0.25×` to `4×` in `0.25×` increments / 支援 `0.25×` 到 `4×`（每次調整 `0.25×`）
- **Toolbar popup**: Fine-tune with `−` / `＋`, reset to `1×`, or pick presets (`1.25×`, `1.5×`, `1.75×`, `2×`)
- **Persistent speed**: Remembers your last speed across sessions via `browser.storage.local`
- **Auto-maintain speed**: Re-applies your chosen speed if the site resets it after ads, episode transitions, or seeking
- **On-screen indicator**: Briefly shows the current speed in the top-right corner (including fullscreen and Shadow DOM players)
- **Multi-language**: Automatically follows Firefox UI language (`en`, `zh_TW`, `zh_CN`, `ja`, `ko`)
- **Privacy-friendly**: Collects no personal data and makes no external network requests

## Keyboard Shortcuts / 快捷鍵

| Key | Action | 功能 |
| --- | --- | --- |
| `C` | Speed up (`+0.25×`) | 加速（`+0.25×`） |
| `Z` | Slow down (`−0.25×`) | 減速（`−0.25×`） |
| `X` | Reset to `1×` | 還原為 `1×` |

> Shortcuts are ignored while typing in input fields (`input`, `textarea`, or `contenteditable`).

## Local Development / 本機測試與打包

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…** and select `manifest.json`.
3. To package for AMO upload, zip the extension files (`manifest.json`, `content.js`, `popup.html`, `popup.js`, and `_locales/`), excluding `.git/`, `README.md`, and any existing `.xpi`/`.zip` files.

## License

Licensed under the [Mozilla Public License 2.0](LICENSE).
