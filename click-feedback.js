const controls = [
  'button', 'summary', '.nav a', '.btn', '.showcase-enter', '.region-marker',
  '.people-index a', '.topic-links a', '.people-sources a', '.region-panel a'
].join(', ');
const activeEffects = new WeakMap();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest(controls);
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
  activeEffects.get(control)?.cancel();
  const effect = reducedMotion.matches
    ? control.animate([{ backgroundColor: '#d8aa65', color: '#211b12' }], 145)
    : control.animate([
        { transform: 'scale(.97)', boxShadow: '0 0 0 0 #deb472a6', filter: 'brightness(1.19)' },
        { transform: 'scale(1)', boxShadow: '0 0 0 8px #deb47200', filter: 'brightness(1)' }
      ], { duration: 330, easing: 'cubic-bezier(.2,.75,.32,1)' });
  activeEffects.set(control, effect);
});
