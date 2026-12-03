/* Kaizen motion: scroll reveals, staggered groups, count-up stats, progress bar. Off when reduced motion is requested. */
{
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    root.classList.add('motion');
    const single = '.section-kicker, .section h2, .section-intro, .gso-lede, .pkg-cta, .gso-card, .case-card, .calc-controls, .faq-list details, .closing-inner > *, .strip-list li, .ov-card, .scorecard, .notice-section, .article-body > *, .see-cta';
    const groups = '.gso-list, .pkg-list, .ov-grid, .strip-list, .faq-list, .blog-list, .case-table tbody';
    document.querySelectorAll(groups).forEach(g => {
      [...g.children].forEach((c, i) => { c.classList.add('m-reveal'); c.style.setProperty('--m-delay', Math.min(i, 7) * 70 + 'ms'); });
    });
    document.querySelectorAll(single).forEach(el => el.classList.add('m-reveal'));
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('m-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.m-reveal').forEach(el => io.observe(el));

    // Count up headline results (+32% etc.) when they come into view
    const counters = document.querySelectorAll('.strip-list strong, .case-stat strong');
    const countIO = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        countIO.unobserve(e.target);
        const el = e.target, m = el.textContent.match(/^([^\d]*)(\d+)(.*)$/);
        if (!m) continue;
        const [, pre, num, post] = m, end = +num, t0 = performance.now(), dur = 1100;
        const step = now => {
          const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + Math.round(end * eased) + post;
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = pre + '0' + post;
        requestAnimationFrame(step);
      }
    }, { threshold: 0.6 });
    counters.forEach(c => countIO.observe(c));

    // Header gains a shadow once you scroll
    const header = document.querySelector('.site-header');
    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // Phone action bar slides in after the hero
    const bar = document.querySelector('.mobile-cta'), hero = document.querySelector('.hero');
    if (bar && hero) {
      bar.classList.add('m-bar');
      new IntersectionObserver(([e]) => bar.classList.toggle('m-bar-on', !e.isIntersecting), { threshold: 0.15 }).observe(hero);
    }
  }
}
