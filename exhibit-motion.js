const preference = matchMedia('(prefers-reduced-motion: reduce)');
const active = new Set();

function enter(element) {
  if (preference.matches || element.contains(document.activeElement)) return;
  const animation = element.animate([
    { opacity: 0.62, transform: 'translateY(12px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 460, easing: 'cubic-bezier(.21,.72,.29,1)' });
  active.add(animation);
  animation.addEventListener('finish', () => active.delete(animation), { once: true });
  animation.addEventListener('cancel', () => active.delete(animation), { once: true });
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    enter(entry.target);
  }
}, { threshold: 0.10 });

for (const element of document.querySelectorAll(
  '.showcase-card, .feature-photo, .yi-viewer, .loom-exhibit, .water-journey, .costume-trail-activity'
)) {
  observer.observe(element);
}

preference.addEventListener('change', event => {
  if (event.matches) for (const animation of active) animation.cancel();
});
