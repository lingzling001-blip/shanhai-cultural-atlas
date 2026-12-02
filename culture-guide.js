const storageKey = 'atlas-culture-guide-v1';
let completed = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) completed = new Set(saved);
} catch {
  // Progress still works for this visit when storage is unavailable.
}

for (const route of document.querySelectorAll('.guide-route')) {
  const checks = [...route.querySelectorAll('input[type="checkbox"]')];
  const status = route.querySelector('.guide-progress');
  function updateProgress() {
    const count = checks.filter(check => check.checked).length;
    status.textContent = count === checks.length ? '已走完这条路线' : `已看 ${count}／${checks.length} 站`;
  }
  for (const check of checks) {
    check.checked = completed.has(check.value);
    check.closest('label').hidden = false;
    check.addEventListener('change', () => {
      if (check.checked) completed.add(check.value);
      else completed.delete(check.value);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...completed]));
      } catch {
        // Keep the current visit's checkboxes usable.
      }
      updateProgress();
    });
  }
  updateProgress();
  status.hidden = false;
}
