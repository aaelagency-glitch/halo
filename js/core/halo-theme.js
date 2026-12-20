(function initHaloTheme() {
  const STORAGE_KEY = 'haloTheme';
  function systemTheme() {
    try {
      return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
    } catch (error) {
      return 'light';
    }
  }

  function storedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (error) {
      return null;
    }
  }

  let theme = storedTheme() || systemTheme();

  function updateButtons() {
    const dark = theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(dark));
      button.dataset.activeTheme = theme;
      button.setAttribute('aria-label', dark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
      button.title = dark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему';
    });
  }

  function apply(nextTheme, persist = true) {
    theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (error) {
        // The visual preference still works when storage is unavailable.
      }
    }
    updateButtons();
  }

  apply(theme, false);
  document.addEventListener('DOMContentLoaded', () => {
    updateButtons();
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.addEventListener('click', () => apply(theme === 'dark' ? 'light' : 'dark'));
    });
  });
})();
