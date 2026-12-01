const search = document.querySelector('.people-search');
const query = document.querySelector('#people-query');
const count = document.querySelector('#people-count');
const links = [...document.querySelectorAll('.people-index a')];
const entries = links.map(link => ({
  link,
  name: link.textContent.trim(),
  card: document.getElementById(link.hash.slice(1))
}));

function filterDirectory() {
  const term = query.value.trim();
  let matches = 0;
  for (const { link, name, card } of entries) {
    const visible = name.includes(term);
    link.hidden = card.hidden = !visible;
    if (visible) matches++;
  }
  count.textContent = term ? `找到 ${matches} 个民族` : `共 ${entries.length} 个民族`;
}

function revealLinkedEntry() {
  const entry = document.getElementById(location.hash.slice(1));
  if (!entry?.classList.contains('people-card') || !entry.hidden) return;
  query.value = '';
  filterDirectory();
  entry.scrollIntoView();
}

search.hidden = false;
query.addEventListener('input', filterDirectory);
window.addEventListener('hashchange', revealLinkedEntry);
