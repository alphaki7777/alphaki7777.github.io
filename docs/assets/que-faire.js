(() => {
  const cards = document.querySelectorAll('.card-s.act');
  if (!cards.length) return;
  let last = null;
  const FOC = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const open = (btn) => {
    const d = document.getElementById('fiche-' + btn.dataset.fiche);
    if (!d || d.open) return;
    last = btn;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('fiche-on');
    d.scrollTop = 0;
    d.querySelector('.fiche-x').focus();
  };
  const close = (d) => { if (typeof d.close === 'function') d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } };
  cards.forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const b = c.querySelector('.act-open');
    if (b) open(b);
  }));
  document.querySelectorAll('dialog.fiche').forEach(d => {
    d.querySelector('.fiche-x').addEventListener('click', () => close(d));
    d.addEventListener('click', e => { if (e.target === d) close(d); });
    d.addEventListener('close', () => {
      document.documentElement.classList.remove('fiche-on');
      if (last) { last.focus(); last = null; }
    });
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(d); return; }
      if (e.key !== 'Tab') return;
      const f = [...d.querySelectorAll(FOC)].filter(x => x.offsetParent !== null || x === document.activeElement);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  });
})();
