# Streaming Video Speed Control

[繁體中文](../README.md) | [简体中文](./README.zh-CN.md) | **English** | [日本語](./README.ja.md) | [한국어](./README.ko.md)

A lightweight Firefox extension that lets you freely adjust video playback speed on **Disney+** and **Prime Video**. Whether you want to breeze through documentaries, study foreign-language shows, or slow down fast dialogue, you can switch speed on the fly without leaving the player.

**👉 [Install from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/%E4%B8%B2%E6%B5%81%E5%BD%B1%E7%89%87%E9%80%9F%E5%BA%A6%E6%8E%A7%E5%88%B6/)**

## Features

- **Customizable keyboard shortcuts**: Speed up, slow down, or reset with a single keystroke—or rebind them to any key or modifier combo in **Settings** (applies immediately)
- **Toolbar popup**: Click the toolbar icon to fine-tune with `−` / `＋`, or jump directly to `1.25×`, `1.5×`, `1.75×`, or `2×`
- **0.25× to 4× range**: Adjusts in `0.25×` increments
- **Independent per-page control**: Each tab and website keeps its own independent playback speed (e.g., Prime Video at `1.5×` while Disney+ stays at `1.25×`)
- **On-screen overlay**: Briefly displays the current speed in the top-right corner (works in fullscreen and Shadow DOM players)
- **Starts at 1×, persists during continuous playback**: Every newly opened or reloaded site starts at the default `1×`; your chosen speed is maintained within the same page across continuous playback (next episode, after ads, or seeking)
- **Custom sites (on-demand permission)**: Runs on Disney+ and Prime Video by default; you can add extra video sites (e.g. `youtube.com`) in **Settings**, requesting permission only for that specific domain and revoking it on removal
- **Multi-language UI**: Automatically follows your Firefox language (`en`, `zh_TW`, `zh_CN`, `ja`, `ko`)

## Usage

1. Install the extension, open **Disney+** or **Prime Video**, and start playing any video.
2. Adjust playback speed using keyboard shortcuts (defaults):

| Default Key | Action |
| --- | --- |
| `C` | Speed up (`+0.25×`) |
| `Z` | Slow down (`−0.25×`) |
| `X` | Reset to `1×` |

3. Click the extension icon in the toolbar to adjust speed with buttons, or expand **Settings** to customize each shortcut (press `Esc` to cancel) or restore defaults.

## Notes

- Shortcuts are disabled while typing in input fields (`input`, `textarea`, or `contenteditable` elements).
- Assigned shortcuts (default: `C`, `Z`, `X`) take priority over built-in player hotkeys (such as `C` for subtitles on Prime Video). You can rebind them anytime in **Settings** to avoid conflicts.
- Runs only on Disney+ and Prime Video by default; other sites only run if you explicitly add and grant permission in **Settings**.

## Privacy

This extension collects no personal data and makes no external network requests. It only uses the browser's local storage (`storage`) to store your shortcut preferences and custom site list.

## Local Development & Packaging

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…** and select `manifest.json` in the repository root.
3. To package for Mozilla Add-ons (AMO), zip `manifest.json`, `background.js`, `settings.js`, `content.js`, `popup.html`, `popup.js`, `icons/`, and `_locales/` (excluding `.git/`, `docs/`, `README.md`, and any existing archive files).

## Support Development (Donate)

This extension is completely free with no paid features. If you find it useful, voluntary donations are welcome:

- **Ko-fi (outside Taiwan)**: [https://ko-fi.com/Z1J32BHRUX](https://ko-fi.com/Z1J32BHRUX)
  *(Note: Due to PayPal restrictions on domestic transfers in Taiwan, Ko-fi is only available to supporters outside Taiwan.)*
- **Taiwan only (ECPay)**: [https://p.ecpay.com.tw/DAD8CD5](https://p.ecpay.com.tw/DAD8CD5)

## License

Licensed under the [Mozilla Public License 2.0](../LICENSE).
