# 串流影片速度控制（Streaming Video Speed Control）

**繁體中文** | [简体中文](./docs/README.zh-CN.md) | [English](./docs/README.en.md) | [日本語](./docs/README.ja.md) | [한국어](./docs/README.ko.md)

一款輕量級的 Firefox 附加元件，讓你在 **Disney+** 與 **Prime Video** 上自由調整影片播放速度。無論是快速看完教學紀錄片、複習外語影集，或是放慢速度聽清楚台詞，都可以在播放中即時切換，不必離開影片頁面。

**👉 [從 Firefox 附加元件商店安裝](https://addons.mozilla.org/firefox/addon/%E4%B8%B2%E6%B5%81%E5%BD%B1%E7%89%87%E9%80%9F%E5%BA%A6%E6%8E%A7%E5%88%B6/)**

## 功能特色

- **自訂快捷鍵**：預設按鍵即可加速、減速或還原，也可在工具列面板的「設定」中自訂為單鍵或組合鍵，修改後即時生效
- **工具列面板**：點擊瀏覽器工具列圖示，可用 `−`／`＋` 微調，或直接選擇 `1.25×`、`1.5×`、`1.75×`、`2×`
- **0.25× 到 4× 調整範圍**：每次增減 `0.25×`
- **可選「自動記住速度」**：預設開啟，Disney+ 與 Prime Video **各自獨立**記住上次速度（例如 Prime Video 1.5×、Disney+ 1.25×）；關閉後每次開啟影片都會從 `1×` 開始
- **畫面提示**：調整速度時，影片右上角會短暫顯示目前倍速（支援全螢幕與 Shadow DOM 播放器）
- **自動維持速度**：當網站在換集、廣告或拖曳進度條後將速度重設時，會自動改回你設定的速度
- **多語系介面**：自動跟隨 Firefox 瀏覽器語系（繁體中文、簡體中文、English、日本語、한국어）

## 使用方式

1. 安裝附加元件後，開啟 **Disney+** 或 **Prime Video** 並播放任意影片。
2. 使用鍵盤快捷鍵調整播放速度（預設值）：

| 預設按鍵 | 功能 |
| --- | --- |
| `C` | 加速（每次 `+0.25×`） |
| `Z` | 減速（每次 `−0.25×`） |
| `X` | 還原為 `1×` |

3. 點擊瀏覽器工具列上的附加元件圖示，除了可用按鈕調整倍速外，展開底部的「**設定**」可切換「自動記住上次播放速度」、點擊各按鍵重新綁定快捷鍵（按 `Esc` 取消），或一鍵重設回預設值。

## 注意事項

- 在輸入框打字時（如搜尋欄、`input`、`textarea` 或可編輯區域），快捷鍵不會觸發。
- 本附加元件會優先攔截已設定的快捷鍵（預設為 `C`、`Z`、`X`），若與播放器原有快捷鍵衝突（例如 Prime Video 的 `C` 鍵切換字幕），可在「設定」中自由更換成其他按鍵。
- 僅於 Disney+ 與 Prime Video 相關網域執行。

## 隱私權

本附加元件不收集、不傳送任何個人資料，也不會連線至任何外部伺服器，僅使用瀏覽器的本機儲存空間（`storage`）保存你的快捷鍵偏好與（若啟用）上次選擇的播放速度。

## 本機開發與打包

1. 在 Firefox 開啟 `about:debugging#/runtime/this-firefox`。
2. 點擊「**載入暫時附加元件…**」，選擇根目錄的 `manifest.json`。
3. 如需打包上傳至 Mozilla Add-ons (AMO)，請將 `manifest.json`、`settings.js`、`content.js`、`popup.html`、`popup.js`、`icons/` 與 `_locales/` 壓縮為 `.zip`（排除 `.git/`、`docs/`、`README.md` 與既有壓縮檔）。

## 支持開發（Donate）

本附加元件完全免費、無任何付費功能。若覺得對你有幫助，歡迎自願小額贊助支持維護：

- **台灣地區專用（綠界 ECPay）**：[https://p.ecpay.com.tw/DAD8CD5](https://p.ecpay.com.tw/DAD8CD5)
- **Ko-fi（非台灣地區使用）**：[https://ko-fi.com/Z1J32BHRUX](https://ko-fi.com/Z1J32BHRUX)
  *（註：受限於 PayPal 台灣境內轉帳規定，Ko-fi 僅供非台灣地區使用者贊助。）*

## 授權條款

本專案採用 [Mozilla Public License 2.0](./LICENSE) 授權釋出。
