(function () {
  function allowed() {
    try { return /(?:^|;\s*)petto_cookie_consent=preferences(?:;|$)/.test(document.cookie); } catch (_) { return false; }
  }
  function saveTheme(value) {
    if (!allowed()) return;
    try { if (value === 'system') localStorage.removeItem('petto-theme'); else localStorage.setItem('petto-theme', value); } catch (_) {}
  }
  function clear() {
    try { localStorage.removeItem('petto-theme'); } catch (_) {}
    try {
      document.cookie = 'petto_lang=; path=/; max-age=0; samesite=lax';
      document.cookie = 'ap_lang=; path=/appeal; max-age=0; samesite=lax';
    } catch (_) {}
  }
  window.pettoPreferences = { allowed: allowed, saveTheme: saveTheme, clear: clear };
})();
