((root) => {
  const DEFAULT_SHORTCUTS = Object.freeze({
    faster: Object.freeze({ code: "KeyC", ctrl: false, alt: false, shift: false, meta: false }),
    slower: Object.freeze({ code: "KeyZ", ctrl: false, alt: false, shift: false, meta: false }),
    reset: Object.freeze({ code: "KeyX", ctrl: false, alt: false, shift: false, meta: false })
  });

  const MODIFIER_CODES = new Set([
    "ControlLeft", "ControlRight",
    "AltLeft", "AltRight",
    "ShiftLeft", "ShiftRight",
    "MetaLeft", "MetaRight"
  ]);

  const CODE_LABELS = {
    ArrowUp: "↑",
    ArrowDown: "↓",
    ArrowLeft: "←",
    ArrowRight: "→",
    BracketLeft: "[",
    BracketRight: "]",
    Minus: "-",
    Equal: "=",
    Period: ".",
    Comma: ",",
    Slash: "/",
    Backslash: "\\",
    Semicolon: ";",
    Quote: "'",
    Backquote: "`",
    Space: "Space",
    Enter: "Enter",
    Backspace: "Backspace",
    Tab: "Tab",
    NumpadAdd: "Num+",
    NumpadSubtract: "Num-",
    NumpadMultiply: "Num*",
    NumpadDivide: "Num/",
    NumpadDecimal: "Num."
  };

  function cloneBinding(b) {
    return {
      code: b.code,
      ctrl: Boolean(b.ctrl),
      alt: Boolean(b.alt),
      shift: Boolean(b.shift),
      meta: Boolean(b.meta)
    };
  }

  function defaultShortcuts() {
    return {
      faster: cloneBinding(DEFAULT_SHORTCUTS.faster),
      slower: cloneBinding(DEFAULT_SHORTCUTS.slower),
      reset: cloneBinding(DEFAULT_SHORTCUTS.reset)
    };
  }

  function isModifierOnlyCode(code) {
    return MODIFIER_CODES.has(code);
  }

  function normalizeBinding(raw, fallback) {
    if (!raw || typeof raw.code !== "string" || !raw.code || isModifierOnlyCode(raw.code)) {
      return cloneBinding(fallback);
    }
    return cloneBinding(raw);
  }

  function normalizeSettings(stored) {
    const src = stored && typeof stored === "object" ? stored : {};
    const rawShortcuts = src.shortcuts && typeof src.shortcuts === "object" ? src.shortcuts : {};
    return {
      shortcuts: {
        faster: normalizeBinding(rawShortcuts.faster, DEFAULT_SHORTCUTS.faster),
        slower: normalizeBinding(rawShortcuts.slower, DEFAULT_SHORTCUTS.slower),
        reset: normalizeBinding(rawShortcuts.reset, DEFAULT_SHORTCUTS.reset)
      }
    };
  }

  function eventToBinding(e) {
    if (!e || typeof e.code !== "string" || !e.code) return null;
    if (e.code === "Escape" || isModifierOnlyCode(e.code)) return null;
    return {
      code: e.code,
      ctrl: Boolean(e.ctrlKey),
      alt: Boolean(e.altKey),
      shift: Boolean(e.shiftKey),
      meta: Boolean(e.metaKey)
    };
  }

  function matchesShortcut(e, binding) {
    if (!e || !binding) return false;
    return (
      e.code === binding.code &&
      Boolean(e.ctrlKey) === Boolean(binding.ctrl) &&
      Boolean(e.altKey) === Boolean(binding.alt) &&
      Boolean(e.shiftKey) === Boolean(binding.shift) &&
      Boolean(e.metaKey) === Boolean(binding.meta)
    );
  }

  function shortcutSignature(binding) {
    if (!binding) return "";
    return `${binding.ctrl ? 1 : 0}:${binding.alt ? 1 : 0}:${binding.shift ? 1 : 0}:${binding.meta ? 1 : 0}:${binding.code}`;
  }

  function findShortcutConflict(shortcuts, action, candidate) {
    const sig = shortcutSignature(candidate);
    for (const key of ["faster", "slower", "reset"]) {
      if (key !== action && shortcutSignature(shortcuts[key]) === sig) {
        return key;
      }
    }
    return null;
  }

  function formatKeyCode(code) {
    if (!code) return "";
    if (CODE_LABELS[code]) return CODE_LABELS[code];
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return "Num" + code.slice(6);
    return code;
  }

  function formatShortcut(binding) {
    if (!binding || !binding.code) return "";
    const parts = [];
    if (binding.ctrl) parts.push("Ctrl");
    if (binding.alt) parts.push("Alt");
    if (binding.shift) parts.push("Shift");
    if (binding.meta) parts.push("Meta");
    parts.push(formatKeyCode(binding.code));
    return parts.join("+");
  }

  const BUILTIN_HOSTS = /(^|\.)(disneyplus\.com|primevideo\.com|amazon\.com)$/;

  function parseCustomSite(input) {
    let s = String(input || "").trim().toLowerCase();
    if (!s) return null;
    let scheme = "*";
    const schemeMatch = s.match(/^(https?):\/\//);
    if (schemeMatch) {
      scheme = schemeMatch[1];
      s = s.slice(schemeMatch[0].length);
    } else if (s.startsWith("*://")) {
      s = s.slice(4);
    }
    s = s.split(/[/?#]/)[0];
    s = s.replace(/:\d+$/, "");
    let explicitWildcard = false;
    if (s.startsWith("*.")) {
      explicitWildcard = true;
      s = s.slice(2);
    }
    s = s.replace(/^\.+|\.+$/g, "");
    if (!s || !/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(s)) return null;
    if (s !== "localhost" && !s.includes(".")) return null;
    if (BUILTIN_HOSTS.test(s)) return { builtin: true, host: s };
    if (!explicitWildcard && s.startsWith("www.")) {
      s = s.slice(4);
    }
    const hostPattern = s === "localhost" ? "localhost" : "*." + s;
    return {
      builtin: false,
      host: s,
      pattern: `${scheme}://${hostPattern}/*`
    };
  }

  const api = {
    DEFAULT_SHORTCUTS,
    parseCustomSite,
    defaultShortcuts,
    isModifierOnlyCode,
    normalizeBinding,
    normalizeSettings,
    eventToBinding,
    matchesShortcut,
    shortcutSignature,
    findShortcutConflict,
    formatShortcut
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.StreamSpeedSettings = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
