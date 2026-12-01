const dialog = document.querySelector('#costume-viewer');
const heading = dialog.querySelector('#costume-viewer-title');
const portrait = dialog.querySelector('.costume-viewer-portrait');
const reference = dialog.querySelector('.costume-viewer-reference');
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
  const archive = card.querySelector('.people-reference figure').cloneNode(true);
  heading.textContent = image.alt.replace(/卡通形象$/, '');
  const art = document.createElement('div');
  art.className = 'costume-viewer-art';
  art.append(image);
  portrait.replaceChildren(art, figure.querySelector('figcaption').cloneNode(true));
  showDetail('full');
  reference.replaceChildren(archive);
  dialog.showModal();
  closeButton.focus();
});

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
