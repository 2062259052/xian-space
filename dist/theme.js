(() => {
  const storageKey = 'xian-space-theme';
  let theme = 'dark';
  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
  } catch {
    // The switch also works when browser storage is unavailable.
  }
  document.documentElement.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    const updateButton = () => {
      const isDark = document.documentElement.dataset.theme === 'dark';
      button.innerHTML = `<span aria-hidden="true">${isDark ? '☀' : '☾'}</span><span>${isDark ? '白天' : '黑夜'}</span>`;
      button.setAttribute('aria-label', isDark ? '切换到白天模式' : '切换到黑夜模式');
      button.title = isDark ? '切换到白天模式' : '切换到黑夜模式';
      document.querySelector('meta[name="theme-color"]').content = isDark ? '#101322' : '#f4f6fc';
    };
    button.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = nextTheme;
      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch {
        // Keep the chosen theme for the current page session.
      }
      updateButton();
    });
    updateButton();
  });
})();
