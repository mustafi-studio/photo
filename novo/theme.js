// Light, dark or like the system, for the card page only. Loaded before the page is painted, so that nothing flashes.
(() => {
  const root = document.documentElement;
  let look = 'system';
  try { look = localStorage.getItem('look') || look; } catch { /* private mode */ }
  const apply = () => {
    if (look === 'system') delete root.dataset.look; else root.dataset.look = look;
    for (const b of document.querySelectorAll('.looks button')) b.setAttribute('aria-pressed', b.dataset.set === look);
  };
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    for (const b of document.querySelectorAll('.looks button')) b.addEventListener('click', () => {
      look = b.dataset.set;
      try { localStorage.setItem('look', look); } catch { /* private mode */ }
      apply();
    });
  });
})();
