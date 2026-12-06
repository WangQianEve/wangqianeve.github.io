// Portfolio home: landing highlight, scroll reveal, chip filter, video previews on hover.
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Highlights sweep in once the intro paragraph has faded in.
  const intro = document.querySelector('.h-intro');
  if (intro) setTimeout(function () { intro.classList.add('ready'); }, reduce ? 0 : 900);

  // Scroll reveal. Cards in the same row get a small stagger.
  const items = Array.from(document.querySelectorAll('.h-reveal, .h-dcard'));
  function stagger(el) {
    const grid = el.parentElement;
    if (!grid || !grid.matches('.h-grid, .h-dgrid')) return;
    const visible = Array.from(grid.children).filter(function (c) { return !c.classList.contains('hide'); });
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    el.style.setProperty('--rd', (visible.indexOf(el) % cols) * 0.08 + 's');
  }
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('shown'); });
  } else {
    document.querySelectorAll('.h-dcard').forEach(function (el) { el.classList.add('h-reveal'); });
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        stagger(e.target);
        e.target.classList.add('shown');
        // drop the delay after the reveal so hover responds instantly
        setTimeout(function () { e.target.style.removeProperty('--rd'); }, 1000);
        io.unobserve(e.target);
      });
    }, {rootMargin: '0px 0px -8% 0px', threshold: 0.12});
    items.forEach(function (el) { io.observe(el); });
  }

  // Chip filter for the dark section.
  const dark = document.querySelector('.h-dark');
  if (dark) {
    const chips = dark.querySelectorAll('.h-chips button');
    const cards = Array.from(dark.querySelectorAll('.h-dcard'));
    function apply(filter, animate) {
      chips.forEach(function (c) {
        const on = c.dataset.filter === filter;
        c.classList.toggle('on', on);
        c.setAttribute('aria-selected', on);
      });
      let i = 0;
      cards.forEach(function (card) {
        const g = card.dataset.group;
        const show = filter === 'selected' ? card.hasAttribute('data-sel')
          : filter === 'engineering' ? g === 'eng' : g === 'stu';
        card.classList.toggle('hide', !show);
        if (show && animate && !reduce) {
          card.classList.add('shown');
          card.classList.remove('swap');
          void card.offsetWidth; // restart the animation
          card.style.setProperty('--rd', (i++ % 3) * 0.06 + 's');
          card.classList.add('swap');
        }
      });
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () { apply(c.dataset.filter, true); });
    });
    apply('selected', false);
  }

  // Video thumbnails play while hovered.
  document.querySelectorAll('.h-dcard').forEach(function (card) {
    const v = card.querySelector('video');
    if (!v) return;
    card.addEventListener('mouseenter', function () { v.play().catch(function () {}); });
    card.addEventListener('mouseleave', function () { v.pause(); });
  });

  // Switcher turns dark while it sits over the black section.
  const sw = document.querySelector('.h-switch');
  if (sw && dark) {
    const check = function () {
      const r = sw.getBoundingClientRect(), d = dark.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      sw.classList.toggle('dark', mid > d.top && mid < d.bottom + 200);
    };
    window.addEventListener('scroll', check, {passive: true});
    check();
  }
})();
