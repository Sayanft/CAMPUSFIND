document.addEventListener('DOMContentLoaded', () => {
  const search = document.getElementById('reportSearch');
  const type = document.getElementById('typeFilter');
  const grid = document.getElementById('reportGrid');
  const empty = document.getElementById('emptyState');
  if (!grid) return;
  const filter = () => {
    const q = (search?.value || '').toLowerCase().trim();
    const t = type?.value || 'ALL';
    let visible = 0;
    grid.querySelectorAll('.report-card').forEach(card => {
      const matches = (card.dataset.search || '').toLowerCase().includes(q) && (t === 'ALL' || card.dataset.type === t);
      card.hidden = !matches; if (matches) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  };
  search?.addEventListener('input', filter);
  type?.addEventListener('change', filter);
});
