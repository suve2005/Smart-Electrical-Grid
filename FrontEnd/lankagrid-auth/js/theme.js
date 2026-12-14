(function () {
  'use strict';

  const KEY = 'lg-theme';
  const root = document.documentElement;
  let timer;

  function readStored() {
    try {
      const theme = localStorage.getItem(KEY);
      return theme === 'light' || theme === 'dark' ? theme : null;
    } catch (error) {
      console.error('Could not read the saved theme preference.', error);
      return null;
    }
  }

  function syncControls(theme) {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
      button.setAttribute('title', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    });
    document.querySelectorAll('[data-setting="display.theme"]').forEach(function (select) {
      select.value = theme;
    });
  }

  function apply(theme, animate, persist) {
    if (theme !== 'light' && theme !== 'dark') return;
    if (animate) {
      root.classList.add('theme-transition');
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { root.classList.remove('theme-transition'); }, 300);
    }
    root.setAttribute('data-theme', theme);
    syncControls(theme);
    if (persist) {
      try {
        localStorage.setItem(KEY, theme);
      } catch (error) {
        console.error('Could not save the theme preference in local storage.', error);
      }
    }
    window.dispatchEvent(new CustomEvent('lg-theme-change', { detail: { theme: theme } }));
  }

  function current() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function setTheme(theme) {
    apply(theme, true, true);
  }

  apply(readStored() || 'dark', false, false);
  window.LankaGridTheme = { getTheme: current, setTheme: setTheme };

  document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-theme-toggle]');
    if (button) setTheme(current() === 'dark' ? 'light' : 'dark');
  });

  document.addEventListener('DOMContentLoaded', function () {
    syncControls(current());
  });
})();
