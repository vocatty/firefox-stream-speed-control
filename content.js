(() => {
  const S = globalThis.StreamSpeedSettings;
  const STEP = 0.25, MIN = 0.25, MAX = 4;
  let speed = 1;
  let settings = S.normalizeSettings({});
  let videos = [];
  let overlay = null;
  let hideTimer = null;
  const hooked = new WeakSet();

  function clampSpeed(s) {
    return Math.min(MAX, Math.max(MIN, Math.round(s * 100) / 100));
  }

  // 載入設定與（若開啟自動記住速度）上次使用的速度
  browser.storage.local.get(["speed", "rememberSpeed", "shortcuts"]).then((r) => {
    settings = S.normalizeSettings(r);
    if (settings.rememberSpeed && r && typeof r.speed === "number") {
      speed = clampSpeed(r.speed);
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
    if (settings.rememberSpeed) {
      browser.storage.local.set({ speed });
    }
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
    if (!overlay) {
      overlay = document.createElement("div");
      Object.assign(overlay.style, {
        position: "fixed", top: "8%", right: "5%", zIndex: "2147483647",
        padding: "8px 16px", borderRadius: "8px",
        background: "rgba(0,0,0,0.75)", color: "#fff",
        font: "bold 24px sans-serif", pointerEvents: "none"
      });
    }
    const host = overlayHost();
    if (overlay.parentNode !== host) host.appendChild(overlay);
    overlay.textContent = +speed.toFixed(2) + "×";
    overlay.style.display = "block";
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (overlay.style.display = "none"), 1500);
  }

  // 快捷鍵控制（預設：C 加速、Z 減速、X 還原，支援自訂）
  window.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
    if (!videos.length) return;
    let handled = true;
    if (S.matchesShortcut(e, settings.shortcuts.faster)) setSpeed(speed + STEP);
    else if (S.matchesShortcut(e, settings.shortcuts.slower)) setSpeed(speed - STEP);
    else if (S.matchesShortcut(e, settings.shortcuts.reset)) setSpeed(1);
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // 接收工具列彈出視窗的指令
  browser.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "setSpeed") setSpeed(msg.speed);
    if (msg && msg.type === "getSpeed") return Promise.resolve({ speed, hasVideo: videos.length > 0 });
  });
})();
