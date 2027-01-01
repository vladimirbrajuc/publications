(function () {
  function updateChevrons() {
    const up = document.getElementById('chev-up');
    const down = document.getElementById('chev-down');
    if (!up || !down) return;
    const y = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    up.classList.toggle('hidden', y <= 180);
    down.classList.toggle('hidden', maxScroll <= 80 || y >= maxScroll - 120);
  }
  const up = document.getElementById('chev-up');
  const down = document.getElementById('chev-down');
  if (up) up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  if (down) down.addEventListener('click', function () { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }); });
  window.addEventListener('scroll', updateChevrons, { passive: true });
  window.addEventListener('resize', updateChevrons);
  updateChevrons();

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2000);
  }

  document.querySelectorAll('.cite-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      const targetId = tab.dataset.target;
      document.querySelectorAll('.cite-tab').forEach(function (b) { b.classList.remove('active'); });
      tab.classList.add('active');
      document.querySelectorAll('.cite-out').forEach(function (box) {
        box.style.display = (box.id === targetId) ? 'block' : 'none';
      });
    });
  });

  const copyBtn = document.getElementById('btn-copy-cite');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const visible = Array.from(document.querySelectorAll('.cite-out')).find(function (b) {
        return b.style.display !== 'none';
      });
      if (!visible) return;
      const text = visible.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { showToast(copyBtn.dataset.copied || 'Copied'); });
      }
    });
  }

  document.querySelectorAll('.toc-link').forEach(function (link) {
    link.addEventListener('click', function () {
      document.querySelectorAll('.toc-link').forEach(function (l) { l.classList.remove('active'); });
      link.classList.add('active');
    });
  });
})();
