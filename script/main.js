/* 2-State Theme Switcher (First-Visit System Detection + Caching) & Hash Fragment Router */

(function () {
  'use strict';

  const SUN_ICON =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';

  const MOON_ICON =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  const ROUTES = ['home', 'about', 'work', 'skills', 'education', 'cv', 'contact'];
  const fragmentCache = new Map();
  let transitionTimer = null;
  let loadToken = 0;

  function isValidTheme(value) {
    return value === 'light' || value === 'dark';
  }

  function getSystemTheme() {
    if (window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  }

  function readCookieTheme() {
    try {
      const match = document.cookie.match(/(?:^|;\s*)theme=(light|dark)(?:;|$)/);
      return match ? match[1] : null;
    } catch (_) {
      return null;
    }
  }

  function saveCachedTheme(theme) {
    try {
      localStorage.setItem('theme', theme);
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
    try {
      document.cookie = 'theme=' + theme + '; path=/; max-age=31536000; SameSite=Lax';
    } catch (_) {
      // Ignore cookie errors in restricted contexts
    }
  }

  function readCachedTheme() {
    try {
      const saved = localStorage.getItem('theme');
      if (isValidTheme(saved)) return saved;
    } catch (_) {
      // Ignore storage errors and fall back to cookie
    }
    const cookieTheme = readCookieTheme();
    if (isValidTheme(cookieTheme)) return cookieTheme;

    const detected = getSystemTheme();
    saveCachedTheme(detected);
    return detected;
  }

  function syncThemeButton(btn, theme) {
    if (!btn) return;
    const isDark = theme === 'dark';
    const next = isDark ? 'light' : 'dark';
    const label = 'Switch to ' + next + ' theme';
    btn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function applyTheme(theme, animate) {
    const root = document.documentElement;
    const nextTheme = isValidTheme(theme) ? theme : 'dark';
    const prevTheme = root.dataset.theme;

    if (animate && prevTheme && prevTheme !== nextTheme) {
      root.classList.add('theme-transitioning');
      void root.offsetWidth;
      if (transitionTimer) clearTimeout(transitionTimer);
      transitionTimer = setTimeout(() => {
        root.classList.remove('theme-transitioning');
        transitionTimer = null;
      }, 500);
    }

    root.dataset.theme = nextTheme;
    syncThemeButton(document.getElementById('theme-toggle'), nextTheme);
  }

  function initTheme() {
    const initialTheme = isValidTheme(document.documentElement.dataset.theme)
      ? document.documentElement.dataset.theme
      : readCachedTheme();

    applyTheme(initialTheme, false);

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const activeTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';
        saveCachedTheme(nextTheme);
        applyTheme(nextTheme, true);
      });
    }

    window.addEventListener('storage', (event) => {
      if (event.key !== 'theme' || !isValidTheme(event.newValue)) return;
      applyTheme(event.newValue, true);
    });
  }

  function getRouteFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    return ROUTES.includes(raw) ? raw : 'home';
  }

  async function loadFragment(route) {
    if (fragmentCache.has(route)) {
      return fragmentCache.get(route);
    }
    const response = await fetch('page/' + route + '.html');
    if (!response.ok) {
      throw new Error('Failed to load page: ' + route);
    }
    const html = await response.text();
    fragmentCache.set(route, html);
    return html;
  }

  function updateNavChrome(route) {
    const links = document.querySelectorAll('.topbar [data-route]');
    links.forEach((link) => {
      if (link.getAttribute('data-route') === route) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const footerNav = document.getElementById('footer-nav');
    if (footerNav) {
      if (route === 'home') {
        footerNav.setAttribute('href', '#contact');
        footerNav.setAttribute('data-route', 'contact');
        footerNav.textContent = 'contact \u2192';
      } else {
        footerNav.setAttribute('href', '#home');
        footerNav.setAttribute('data-route', 'home');
        footerNav.textContent = '\u2190 home';
      }
    }
  }

  async function renderRoute(route, isInitial) {
    const main = document.getElementById('main-content');
    if (!main) return;

    const currentToken = ++loadToken;
    updateNavChrome(route);

    try {
      const html = await loadFragment(route);
      if (currentToken !== loadToken) return;

      main.innerHTML = html;

      if (!isInitial) {
        main.classList.remove('page-enter');
        void main.offsetWidth;
        main.classList.add('page-enter');
        window.scrollTo(0, 0);
      }
    } catch (_) {
      if (currentToken !== loadToken) return;
      main.innerHTML = '<p class="prose">Failed to load section.</p>';
    }
  }

  function initRouter() {
    window.addEventListener('hashchange', () => {
      renderRoute(getRouteFromHash(), false);
    });
    renderRoute(getRouteFromHash(), true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initRouter();
  });
})();
