const map = document.querySelector('#map');
const markers = [...map.querySelectorAll('.region-marker')];
const panels = [...map.querySelectorAll('.region-panel')];
const regionStatus = map.querySelector('#region-status');

function showRegion(id, announce = false) {
  for (const panel of panels) panel.hidden = panel.id !== id;
  for (const marker of markers) {
    if (marker.hash === '#' + id) marker.setAttribute('aria-current', 'true');
    else marker.removeAttribute('aria-current');
  }
  if (announce) {
    const panel = document.getElementById(id);
    regionStatus.textContent = '已显示' + panel.querySelector('h3').textContent + '的文化展项。';
    if (matchMedia('(max-width: 820px)').matches) {
      panel.scrollIntoView({ block: 'start' });
    }
  }
}

function showLinkedRegion() {
  const id = location.hash.slice(1);
  if (panels.some(panel => panel.id === id)) showRegion(id);
}

for (const marker of markers) {
  marker.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = marker.hash;
    if (location.hash !== hash) history.pushState(null, '', hash);
    showRegion(hash.slice(1), true);
  });
}

showRegion('map-region-guizhou');
showLinkedRegion();
window.addEventListener('hashchange', showLinkedRegion);
