/* Icon-Only Dual Theme Toggle with Synchronized Smooth Transition */

(function () {
  'use strict';

  const SUN_ICON =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';

  const MOON_ICON =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  let transitionTimer = null;

  function syncThemeButton(btn, theme) {
    const isDark = theme === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    const label = 'Switch to ' + nextTheme + ' theme';
    btn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function initTheme() {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    syncThemeButton(btn, current);

    btn.addEventListener('click', () => {
      const root = document.documentElement;
      const active = root.dataset.theme === 'light' ? 'light' : 'dark';
      const next = active === 'dark' ? 'light' : 'dark';

      root.classList.add('theme-transitioning');
      if (transitionTimer) clearTimeout(transitionTimer);

      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (_) {
        // Ignore storage errors in restricted contexts
      }
      syncThemeButton(btn, next);

      transitionTimer = setTimeout(() => {
        root.classList.remove('theme-transitioning');
        transitionTimer = null;
      }, 420);
    });
  }

  document.addEventListener('DOMContentLoaded', initTheme);
})();
