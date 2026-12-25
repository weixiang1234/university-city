// Home map links use the same destination as the directory links.
(() => {
  const keys = new Set(['engineering', 'innovation', 'industry', 'memories', 'milestones', 'projects', 'campus']);
  document.querySelectorAll('.district-hit').forEach(hit => {
    const key = hit.dataset.district;
    if (!keys.has(key)) return;
    const enter = () => { window.location.href = `district.html?district=${key}`; };
    hit.addEventListener('click', enter);
    hit.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        enter();
      }
    });
  });
})();
