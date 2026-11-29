let speed = 1;
const label = document.getElementById("label");

function applyI18n() {
  if (typeof browser === "undefined" || !browser.i18n) return;
  document.documentElement.lang = browser.i18n.getUILanguage();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const msg = browser.i18n.getMessage(el.dataset.i18n);
    if (msg) el.textContent = msg;
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const msg = browser.i18n.getMessage(el.dataset.i18nTitle);
    if (msg) {
      el.title = msg;
      el.setAttribute("aria-label", msg);
    }
  });
}

function render() { label.textContent = +speed.toFixed(2) + "×"; }

async function send(s) {
  speed = Math.min(4, Math.max(0.25, s));
  render();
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

browser.storage.local.get("speed").then((r) => {
  if (r && r.speed) speed = r.speed;
  render();
});
