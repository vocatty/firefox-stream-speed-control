const S = globalThis.StreamSpeedSettings;
let speed = 1;
let settings = S.normalizeSettings({});
let recordingAction = null;

const label = document.getElementById("label");
const hint = document.getElementById("hint");
const rememberCheckbox = document.getElementById("rememberSpeed");
const statusEl = document.getElementById("shortcutStatus");
const keyButtons = Array.from(document.querySelectorAll(".key-btn"));

function t(key, subs) {
  if (typeof browser === "undefined" || !browser.i18n) return "";
  return browser.i18n.getMessage(key, subs) || "";
}

function applyI18n() {
  if (typeof browser === "undefined" || !browser.i18n) return;
  document.documentElement.lang = browser.i18n.getUILanguage();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const msg = t(el.dataset.i18n);
    if (msg) el.textContent = msg;
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const msg = t(el.dataset.i18nTitle);
    if (msg) {
      el.title = msg;
      el.setAttribute("aria-label", msg);
    }
  });
}

function renderSpeed() {
  label.textContent = +speed.toFixed(2) + "×";
}

function renderHint() {
  const slower = S.formatShortcut(settings.shortcuts.slower);
  const faster = S.formatShortcut(settings.shortcuts.faster);
  const reset = S.formatShortcut(settings.shortcuts.reset);
  hint.textContent = t("shortcutHint", [slower, faster, reset])
    || `Shortcuts: ${slower} slower · ${faster} faster · ${reset} reset`;
}

function renderShortcuts() {
  keyButtons.forEach((btn) => {
    const action = btn.dataset.action;
    const isRec = recordingAction === action;
    btn.classList.toggle("recording", isRec);
    btn.textContent = isRec
      ? (t("pressAnyKey") || "Press key…")
      : S.formatShortcut(settings.shortcuts[action]);
  });
  renderHint();
}

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function stopRecording() {
  if (!recordingAction) return;
  recordingAction = null;
  renderShortcuts();
}

async function send(s) {
  speed = Math.min(4, Math.max(0.25, Math.round(s * 100) / 100));
  renderSpeed();
  if (settings.rememberSpeed) {
    browser.storage.local.set({ speed });
  }
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab) browser.tabs.sendMessage(tab.id, { type: "setSpeed", speed }).catch(() => {});
}

applyI18n();

document.getElementById("minus").onclick = () => send(speed - 0.25);
document.getElementById("plus").onclick = () => send(speed + 0.25);
document.getElementById("reset").onclick = () => send(1);

[1.25, 1.5, 1.75, 2].forEach((s) => {
  const b = document.createElement("button");
  b.textContent = s + "×";
  b.onclick = () => send(s);
  document.getElementById("presets").appendChild(b);
});

rememberCheckbox.addEventListener("change", () => {
  settings.rememberSpeed = rememberCheckbox.checked;
  if (settings.rememberSpeed) {
    browser.storage.local.set({ rememberSpeed: true, speed });
  } else {
    browser.storage.local.set({ rememberSpeed: false });
    browser.storage.local.remove("speed");
  }
});

keyButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setStatus("");
    recordingAction = recordingAction === btn.dataset.action ? null : btn.dataset.action;
    renderShortcuts();
  });
});

document.addEventListener("click", () => {
  if (recordingAction) stopRecording();
});

window.addEventListener("keydown", (e) => {
  if (!recordingAction) return;
  e.preventDefault();
  e.stopPropagation();

  if (e.code === "Escape") {
    setStatus("");
    stopRecording();
    return;
  }

  const candidate = S.eventToBinding(e);
  if (!candidate) return; // 等待修飾鍵後的主鍵

  const conflict = S.findShortcutConflict(settings.shortcuts, recordingAction, candidate);
  if (conflict) {
    setStatus(t("shortcutConflict") || "Key already assigned to another action.");
    return;
  }

  settings.shortcuts[recordingAction] = candidate;
  setStatus("");
  stopRecording();
  browser.storage.local.set({ shortcuts: settings.shortcuts });
}, true);

document.getElementById("resetShortcuts").addEventListener("click", () => {
  settings.shortcuts = S.defaultShortcuts();
  setStatus("");
  recordingAction = null;
  renderShortcuts();
  browser.storage.local.set({ shortcuts: settings.shortcuts });
});

async function init() {
  const stored = await browser.storage.local.get(["speed", "rememberSpeed", "shortcuts"]);
  settings = S.normalizeSettings(stored);
  rememberCheckbox.checked = settings.rememberSpeed;
  renderShortcuts();

  // 優先同步當前分頁實際速度（關閉「自動記住速度」時尤其重要）
  let synced = false;
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      const res = await browser.tabs.sendMessage(tab.id, { type: "getSpeed" });
      if (res && typeof res.speed === "number") {
        speed = res.speed;
        synced = true;
      }
    }
  } catch (_) {}

  if (!synced && settings.rememberSpeed && stored && typeof stored.speed === "number") {
    speed = stored.speed;
  }
  renderSpeed();
}

init();
