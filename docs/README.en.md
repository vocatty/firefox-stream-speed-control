# Streaming Video Speed Control

[繁體中文](../README.md) | [简体中文](./README.zh-CN.md) | **English** | [日本語](./README.ja.md) | [한국어](./README.ko.md)

A lightweight Firefox extension that lets you freely adjust video playback speed on **Disney+** and **Prime Video**. Whether you want to breeze through documentaries, study foreign-language shows, or slow down fast dialogue, you can switch speed on the fly without leaving the player.

## Features

- **Keyboard shortcuts**: Speed up, slow down, or reset with a single keystroke—no mouse needed
- **Toolbar popup**: Click the toolbar icon to fine-tune with `−` / `＋`, or jump directly to `1.25×`, `1.5×`, `1.75×`, or `2×`
- **0.25× to 4× range**: Adjusts in `0.25×` increments
- **Persistent speed**: Remembers your last chosen speed via `browser.storage.local`
- **On-screen overlay**: Briefly displays the current speed in the top-right corner (works in fullscreen and Shadow DOM players)
- **Auto-maintain speed**: Automatically reapplies your chosen speed if the site resets it after ads, episode transitions, or seeking
- **Multi-language UI**: Automatically follows your Firefox language (`en`, `zh_TW`, `zh_CN`, `ja`, `ko`)

## Usage

1. Install the extension, open **Disney+** or **Prime Video**, and start playing any video.
2. Adjust playback speed using keyboard shortcuts:

| Key | Action |
| --- | --- |
| `C` | Speed up (`+0.25×`) |
| `Z` | Slow down (`−0.25×`) |
| `X` | Reset to `1×` |

3. You can also click the extension icon in the browser toolbar to adjust the speed with buttons.

## Notes

- Shortcuts are disabled while typing in input fields (`input`, `textarea`, or `contenteditable` elements).
- This extension takes priority over the `C`, `Z`, and `X` keys, overriding built-in player shortcuts bound to them (such as `C` for subtitles on Prime Video). Use the on-screen player controls for those actions instead.
- Runs only on Disney+ and Prime Video domains.

## Privacy

This extension collects no personal data and makes no external network requests. It only uses the browser's local storage (`storage`) to remember your last selected playback speed.

## Local Development & Packaging

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…** and select `manifest.json` in the repository root.
3. To package for Mozilla Add-ons (AMO), zip `manifest.json`, `content.js`, `popup.html`, `popup.js`, and `_locales/` (excluding `.git/`, `docs/`, `README.md`, and any existing archive files).

## License

Licensed under the [Mozilla Public License 2.0](../LICENSE).
