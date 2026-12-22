(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Simple fade-in on scroll, lightly staggered within a group
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 0.06}s`);
    io.observe(el);
  });

  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Project deck: positions 0 = front, 1 = right, 2 = back (all others), 3 = left
  const deck = document.querySelector('.deck');
  if (deck) {
    const cards = [...deck.querySelectorAll('.deck-card')];
    const num = document.querySelector('[data-deck-num]');
    const title = document.querySelector('[data-deck-title]');
    const desc = document.querySelector('[data-deck-desc]');
    let active = 0, timer = 0;
    const show = (i) => {
      active = (i + cards.length) % cards.length;
      // Backdrop light takes the front project's colour
      const root = document.documentElement.style;
      root.setProperty('--glow', cards[active].dataset.glow);
      root.setProperty('--glow2', cards[active].dataset.glow2);
      cards.forEach((c, k) => {
        const off = (k - active + cards.length) % cards.length;
        // any number of cards: next one on the right, previous on the left, the rest stacked at the back
        const pos = off === 0 ? 0 : off === 1 ? 1 : off === cards.length - 1 ? 3 : 2;
        c.dataset.pos = pos;
        c.tabIndex = pos === 0 ? 0 : -1;
        c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
      const c = cards[active];
      num.textContent = String(active + 1).padStart(2, '0');
      title.textContent = c.dataset.title;
      desc.textContent = c.dataset.desc;
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show(active + 1), 4200); };
    cards.forEach((c) => c.addEventListener('click', (e) => {
      const pos = +c.dataset.pos;
      if (pos === 0) return;            // front card opens the case study
      e.preventDefault();
      show(pos === 3 ? active - 1 : active + 1);
      restart();
    }));
    document.querySelector('[data-deck-prev]').addEventListener('click', () => { show(active - 1); restart(); });
    document.querySelector('[data-deck-next]').addEventListener('click', () => { show(active + 1); restart(); });
    deck.addEventListener('pointerenter', () => clearInterval(timer));
    deck.addEventListener('pointerleave', restart);
    show(0); restart();
  }

  if (reduce) return;

  // Soft highlight that follows the pointer on project cards
  document.querySelectorAll('.spot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', `${e.clientX - r.left}px`);
      el.style.setProperty('--sy', `${e.clientY - r.top}px`);
    });
  });

})();
