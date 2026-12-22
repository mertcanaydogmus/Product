// Case study pages: scale Figma specimens, zoom images, highlight the current section in the side nav.
(() => {
  // Scale each fixed-size Figma specimen to its container width (same as case-original.js)
  const specimens = document.querySelectorAll('.source-component');
  const size = (el) => el.style.setProperty('--source-scale', el.clientWidth / Number(el.style.getPropertyValue('--source-width')));
  specimens.forEach(size);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => entries.forEach(({ target }) => size(target)));
    specimens.forEach((el) => ro.observe(el));
  } else addEventListener('resize', () => specimens.forEach(size));

  // Click-to-zoom for boards and images marked data-zoom
  const zoomLinks = document.querySelectorAll('[data-zoom]');
  if (zoomLinks.length && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'zoom-dialog';
    dialog.setAttribute('aria-label', 'Enlarged image');
    dialog.innerHTML = '<button type="button">Close ×</button><img alt="">';
    document.body.append(dialog);
    const img = dialog.querySelector('img');
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    zoomLinks.forEach((link) => link.addEventListener('click', (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      img.src = link.href;
      img.alt = link.getAttribute('aria-label')?.replace(/ — enlarge$|^Enlarge: /g, '') || '';
      dialog.showModal();
    }));
  }

  // Video covers: swap the cover for a native player on click, so nothing heavy loads before that
  document.querySelectorAll('[data-video]').forEach((cover) => cover.addEventListener('click', (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const player = document.createElement('video');
    player.src = cover.href;
    player.controls = true;
    player.playsInline = true;
    player.setAttribute('aria-label', cover.dataset.video || '4:6 walkthrough by Mertcan Aydoğmuş');
    cover.replaceWith(player);
    player.focus();
    player.play().catch(() => {});   // if the browser blocks it, the controls are there
  }));

  // Mark the side-nav link of the section currently in view
  const links = [...document.querySelectorAll('.case-nav a')];
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting);
      if (!hit) return;
      links.forEach((a) => a.hash === '#' + hit.target.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    }, { rootMargin: '-10% 0px -65% 0px' });
    document.querySelectorAll('.case-section').forEach((s) => io.observe(s));
  }
})();
