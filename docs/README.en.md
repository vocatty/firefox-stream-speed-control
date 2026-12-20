# Streaming Video Speed Control

[繁體中文](../README.md) | [简体中文](./README.zh-CN.md) | **English** | [日本語](./README.ja.md) | [한국어](./README.ko.md)

A lightweight Firefox extension that lets you freely adjust video playback speed on **Disney+** and **Prime Video**. Whether you want to breeze through documentaries, study foreign-language shows, or slow down fast dialogue, you can switch speed on the fly without leaving the player.

**👉 [Install from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/%E4%B8%B2%E6%B5%81%E5%BD%B1%E7%89%87%E9%80%9F%E5%BA%A6%E6%8E%A7%E5%88%B6/)**

## Features

- **Customizable keyboard shortcuts**: Speed up, slow down, or reset with a single keystroke—or rebind them to any key or modifier combo in **Settings** (applies immediately)
- **Toolbar popup**: Click the toolbar icon to fine-tune with `−` / `＋`, or jump directly to `1.25×`, `1.5×`, `1.75×`, or `2×`
- **0.25× to 4× range**: Adjusts in `0.25×` increments
- **Optional persistent speed**: Enabled by default; Disney+ and Prime Video each remember their **own** speed (e.g. Prime Video 1.5×, Disney+ 1.25×); turn it off to always start new videos at `1×`
- **On-screen overlay**: Briefly displays the current speed in the top-right corner (works in fullscreen and Shadow DOM players)
- **Auto-maintain speed**: Automatically reapplies your chosen speed if the site resets it after ads, episode transitions, or seeking
- **Multi-language UI**: Automatically follows your Firefox language (`en`, `zh_TW`, `zh_CN`, `ja`, `ko`)

## Usage

1. Install the extension, open **Disney+** or **Prime Video**, and start playing any video.
2. Adjust playback speed using keyboard shortcuts (defaults):

| Default Key | Action |
| --- | --- |
| `C` | Speed up (`+0.25×`) |
| `Z` | Slow down (`−0.25×`) |
| `X` | Reset to `1×` |

3. Click the extension icon in the toolbar to adjust speed with buttons, or expand **Settings** to toggle **Remember last playback speed**, customize each shortcut (press `Esc` to cancel), or restore defaults.

## Notes

- Shortcuts are disabled while typing in input fields (`input`, `textarea`, or `contenteditable` elements).
- Assigned shortcuts (default: `C`, `Z`, `X`) take priority over built-in player hotkeys (such as `C` for subtitles on Prime Video). You can rebind them anytime in **Settings** to avoid conflicts.
- Runs only on Disney+ and Prime Video domains.

## Privacy

This extension collects no personal data and makes no external network requests. It only uses the browser's local storage (`storage`) to store your shortcut preferences and (when enabled) your last selected playback speed.

## Local Development & Packaging

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…** and select `manifest.json` in the repository root.
3. To package for Mozilla Add-ons (AMO), zip `manifest.json`, `settings.js`, `content.js`, `popup.html`, `popup.js`, `icons/`, and `_locales/` (excluding `.git/`, `docs/`, `README.md`, and any existing archive files).

## Support Development (Donate)

This extension is completely free with no paid features. If you find it useful, voluntary donations are welcome:

- **Ko-fi (outside Taiwan)**: [https://ko-fi.com/Z1J32BHRUX](https://ko-fi.com/Z1J32BHRUX)
  *(Note: Due to PayPal restrictions on domestic transfers in Taiwan, Ko-fi is only available to supporters outside Taiwan.)*
- **Taiwan only (ECPay)**: [https://p.ecpay.com.tw/DAD8CD5](https://p.ecpay.com.tw/DAD8CD5)

## License

Licensed under the [Mozilla Public License 2.0](../LICENSE).
