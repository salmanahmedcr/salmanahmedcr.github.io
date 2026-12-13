(() => {
  let preference = 'system';
  try { preference = localStorage.getItem('formatnest_theme') || 'system'; } catch {}
  if (!['light', 'dark', 'system'].includes(preference)) preference = 'system';
  const resolve = () => preference === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : preference;
  const apply = () => {
    document.documentElement.dataset.theme = resolve();
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.style.colorScheme = resolve();
  };
  apply();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    apply(); window.dispatchEvent(new Event('formatnest:theme'));
  });
  window.formatnestSetTheme = value => {
    if (!['light', 'dark', 'system'].includes(value)) return;
    preference = value;
    try { localStorage.setItem('formatnest_theme', value); } catch {}
    apply(); window.dispatchEvent(new Event('formatnest:theme'));
  };
})();
