(() => {
  const S = globalThis.StreamSpeedSettings;
  const STEP = 0.25, MIN = 0.25, MAX = 4;
  // 每個網站獨立記住速度（例如 speed:primevideo、speed:disneyplus）
  const SPEED_KEY = S.speedStorageKey(location.hostname);
  let speed = 1;
  let settings = S.normalizeSettings({});
  let videos = [];
  let overlay = null;
  let hideTimer = null;
  const hooked = new WeakSet();

  function clampSpeed(s) {
    return Math.min(MAX, Math.max(MIN, Math.round(s * 100) / 100));
  }

  function saveSpeed() {
    if (settings.rememberSpeed) browser.storage.local.set({ [SPEED_KEY]: speed });
  }

  // 載入設定與（若開啟自動記住速度）此網站上次使用的速度
  browser.storage.local.get([SPEED_KEY, "rememberSpeed", "shortcuts"]).then((r) => {
    settings = S.normalizeSettings(r);
    if (settings.rememberSpeed && r && typeof r[SPEED_KEY] === "number") {
      speed = clampSpeed(r[SPEED_KEY]);
    }
    refresh();
  });

  // 即時同步設定變更（免重整頁面）
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.rememberSpeed) {
      settings.rememberSpeed = typeof changes.rememberSpeed.newValue === "boolean"
        ? changes.rememberSpeed.newValue
        : true;
      if (settings.rememberSpeed && videos.length) saveSpeed();
    }
    if (changes.shortcuts) {
      settings = S.normalizeSettings({
        rememberSpeed: settings.rememberSpeed,
        shortcuts: changes.shortcuts.newValue
      });
    }
  });

  // 找出所有 video（包含 Disney+ 放在 shadow DOM 裡的）
  function findVideos(root, out) {
    root.querySelectorAll("video").forEach((v) => out.push(v));
    root.querySelectorAll("*").forEach((el) => {
      const sr = el.openOrClosedShadowRoot || el.shadowRoot;
      if (sr) findVideos(sr, out);
    });
    return out;
  }

  function refresh() {
    videos = findVideos(document, []);
    videos.forEach((v) => {
      if (!hooked.has(v)) {
        hooked.add(v);
        // 網站若自己把速度改回 1，就再改回來
        v.addEventListener("ratechange", () => {
          if (v.playbackRate !== speed) v.playbackRate = speed;
        });
      }
      if (v.playbackRate !== speed) v.playbackRate = speed;
    });
  }

  // 影片是動態載入的（換集、廣告），定時重新掃描
  setInterval(refresh, 2000);

  function setSpeed(s) {
    speed = clampSpeed(s);
    saveSpeed();
    refresh();
    showOverlay();
  }

  // 畫面上短暫顯示目前速度
  function overlayHost() {
    let el = document.fullscreenElement;
    if (!el) return document.body;
    for (;;) {
      const sr = el.openOrClosedShadowRoot || el.shadowRoot;
      if (sr && sr.fullscreenElement) el = sr.fullscreenElement;
      else break;
    }
    return el.tagName === "VIDEO" ? el.parentNode : el;
  }

  function showOverlay() {
    if (!videos.length) return;
    const host = overlayHost();
    if (!host) return;
    if (!overlay) {
      overlay = document.createElement("div");
      Object.assign(overlay.style, {
        position: "fixed", top: "8%", right: "5%", zIndex: "2147483647",
        padding: "8px 16px", borderRadius: "8px",
        background: "rgba(0,0,0,0.75)", color: "#fff",
        font: "bold 24px sans-serif", pointerEvents: "none"
      });
    }
    if (overlay.parentNode !== host) host.appendChild(overlay);
    overlay.textContent = +speed.toFixed(2) + "×";
    overlay.style.display = "block";
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (overlay.style.display = "none"), 1500);
  }

  // 快捷鍵控制（預設：C 加速、Z 減速、X 還原，支援自訂）
  // 本腳本於 document_start 執行，監聽器早於播放器註冊；被處理的按鍵會以
  // stopImmediatePropagation 完整攔截 keydown / keypress / keyup，
  // 避免播放器同時收到按鍵（例如 Prime Video 的 C 鍵會關閉字幕）。
  const swallowed = new Set();

  function isTyping(t) {
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  }

  function swallow(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  window.addEventListener("keydown", (e) => {
    if (isTyping(e.target) || !videos.length) return;
    let action = null;
    if (S.matchesShortcut(e, settings.shortcuts.faster)) action = () => setSpeed(speed + STEP);
    else if (S.matchesShortcut(e, settings.shortcuts.slower)) action = () => setSpeed(speed - STEP);
    else if (S.matchesShortcut(e, settings.shortcuts.reset)) action = () => setSpeed(1);
    if (!action) return;
    swallowed.add(e.code);
    swallow(e);
    action();
  }, true);

  window.addEventListener("keypress", (e) => {
    if (swallowed.has(e.code)) swallow(e);
  }, true);

  window.addEventListener("keyup", (e) => {
    if (swallowed.has(e.code)) {
      swallowed.delete(e.code);
      swallow(e);
    }
  }, true);

  window.addEventListener("blur", () => swallowed.clear());

  // 接收工具列彈出視窗的指令
  browser.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "setSpeed") setSpeed(msg.speed);
    if (msg && msg.type === "getSpeed") {
      // 沒有影片的子框架不回應，避免彈出視窗讀到錯誤的速度
      if (!videos.length && window !== window.top) return;
      return Promise.resolve({ speed, hasVideo: videos.length > 0 });
    }
  });
})();
