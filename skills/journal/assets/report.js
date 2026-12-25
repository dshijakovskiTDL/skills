const nav = document.querySelector('.nav-list');
const links = [...nav.querySelectorAll('a')];

function syncCurrent() {
  const current = CSS.supports('scroll-target-group: auto')
    ? nav.querySelector('a:target-current')
    : nav.querySelector('a.target-current');
  for (const link of links) {
    link.setAttribute('aria-current', link === current ? 'true' : 'false');
  }
}

if (CSS.supports('scroll-target-group: auto')) {
  syncCurrent();
  document.addEventListener('scrollend', syncCurrent);
} else {
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        const on = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('target-current', on);
        link.setAttribute('aria-current', on ? 'true' : 'false');
      }
    }
  }, { rootMargin: '-20% 0px -65% 0px' });
  sections.forEach((section) => observer.observe(section));
}
