// =====================================================
// ATLASSIO COMMON HELPERS (SHARED UTILITIES)
// =====================================================

const AtlassioHelpers = {
  sanitizeAndInspectInput(rawText) {
    if (typeof rawText !== 'string' || rawText.length === 0) {
      return {
        cleanedText: '',
        removedChars: [],
        hasRemovedChars: false
      };
    }

    const forbiddenRegex = /[^\p{L}\p{N}\s,.'\-\n]/u;
    const removedSet = new Set();
    let cleanedText = '';

    for (const ch of rawText) {
      if (forbiddenRegex.test(ch)) {
        removedSet.add(ch);
      } else {
        cleanedText += ch;
      }
    }

    return {
      cleanedText,
      removedChars: Array.from(removedSet),
      hasRemovedChars: removedSet.size > 0
    };
  },

  parseNamesInput(text) {
    if (typeof text !== 'string' || text.trim().length === 0) {
      return [];
    }

    return text
      .split(/[\n,]+/)
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);
  },

  findDuplicateNames(names) {
    if (!Array.isArray(names) || names.length === 0) return [];

    const groupsMap = new Map();
    names.forEach((name) => {
      const key = name.toLowerCase();
      if (!groupsMap.has(key)) {
        groupsMap.set(key, []);
      }
      groupsMap.get(key).push(name);
    });

    return Array.from(groupsMap.values()).filter((group) => group.length > 1);
  },

  removeDuplicateKeepOne(names) {
    if (!Array.isArray(names) || names.length === 0) return [];

    const seen = new Set();
    const result = [];

    for (const name of names) {
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(name);
      }
    }

    return result;
  },

  shuffleArray(items) {
    if (!Array.isArray(items)) return [];
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
  },

  setStatusBar(el, symbol, messages) {
    if (!el) return;
    const cleanMessages = Array.isArray(messages)
      ? messages.filter((m) => typeof m === 'string' && m.trim().length > 0)
      : [];

    if (!symbol && cleanMessages.length === 0) {
      el.textContent = '';
      return;
    }

    const prefix = symbol ? `${symbol} ` : '';
    el.textContent = `${prefix}${cleanMessages.join(' | ')}`;
  },

  async copyTextToClipboard(text) {
    if (typeof text !== 'string' || text.length === 0) return false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Lanjut ke fallback
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(success);
    } catch (_) {
      return false;
    }
  }
};

window.AtlassioUtils = Object.assign({}, window.AtlassioUtils || {}, AtlassioHelpers);

for (const [fnName, fnImpl] of Object.entries(AtlassioHelpers)) {
  if (typeof window[fnName] !== 'function') {
    window[fnName] = fnImpl;
  }
}