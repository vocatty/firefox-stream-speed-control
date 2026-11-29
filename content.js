(() => {
  const STEP = 0.25, MIN = 0.25, MAX = 4;
  let speed = 1;
  let videos = [];
  let overlay = null;
  let hideTimer = null;
  const hooked = new WeakSet();

  // 載入上次使用的速度
  browser.storage.local.get("speed").then((r) => {
    if (r && r.speed) speed = r.speed;
    refresh();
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
    speed = Math.min(MAX, Math.max(MIN, Math.round(s * 100) / 100));
    browser.storage.local.set({ speed });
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

  // 快捷鍵： C 加速、Z 減速、X 還原
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (!videos.length) return;
    let handled = true;
    if (e.code === "KeyC") setSpeed(speed + STEP);
    else if (e.code === "KeyZ") setSpeed(speed - STEP);
    else if (e.code === "KeyX") setSpeed(1);
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // 接收工具列彈出視窗的指令
  browser.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "setSpeed") setSpeed(msg.speed);
    if (msg && msg.type === "getSpeed") return Promise.resolve({ speed, hasVideo: videos.length > 0 });
  });
})();
