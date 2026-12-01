const dialog = document.querySelector('#costume-viewer');
const heading = dialog.querySelector('#costume-viewer-title');
const portrait = dialog.querySelector('.costume-viewer-portrait');
const reference = dialog.querySelector('.costume-viewer-reference');
const grid = dialog.querySelector('.costume-viewer-grid');
const closeButton = dialog.querySelector('.costume-viewer-head button');
const detailButtons = [...dialog.querySelectorAll('[data-costume-detail]')];

function showDetail(view) {
  portrait.dataset.detail = view;
  for (const button of detailButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.costumeDetail === view));
  }
}

for (const button of detailButtons) {
  button.addEventListener('click', () => showDetail(button.dataset.costumeDetail));
}

document.querySelector('#peoples').addEventListener('click', event => {
  if (!(event.target instanceof Element) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('.costume-enlarge');
  if (!link || !dialog.showModal) return;
  event.preventDefault();

  const card = link.closest('.people-card');
  const figure = link.closest('figure');
  const image = link.querySelector('img').cloneNode();
  image.loading = 'eager';
  image.removeAttribute('width');
  image.removeAttribute('height');
  const archive = card.querySelector('[data-costume-reference]');
  heading.textContent = image.alt.replace(/卡通形象$/, '');
  const art = document.createElement('div');
  art.className = 'costume-viewer-art';
  art.append(image);
  for (const [view, label, y] of [['head', '看帽饰', '28%'], ['collar', '看衣襟', '52%'], ['hem', '看衣摆', '78%']]) {
    const hotspot = document.createElement('button');
    hotspot.type = 'button';
    hotspot.className = 'costume-hotspot';
    hotspot.textContent = label;
    hotspot.style.setProperty('--hotspot-y', y);
    hotspot.addEventListener('click', () => {
      showDetail(view);
      detailButtons.find(button => button.dataset.costumeDetail === view)?.focus();
    });
    art.append(hotspot);
  }
  portrait.replaceChildren(art, figure.querySelector('figcaption').cloneNode(true));
  showDetail('full');
  grid.dataset.reference = archive ? 'available' : 'missing';
  if (archive) {
    const title = document.createElement('h3');
    title.textContent = '相关服饰资料';
    reference.replaceChildren(title, archive.cloneNode(true));
  } else {
    const message = document.createElement('p');
    message.className = 'costume-reference-note';
    message.textContent = '暂无可核验的服饰对照图。服饰线索可见插画下方的资料链接。';
    reference.replaceChildren(message);
  }
  dialog.showModal();
  closeButton.focus();
});

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
