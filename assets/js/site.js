// Mockup behavior. On the real site the Brightspot theme handles the menu,
// and checklists don't exist, so none of this gets ported.

// Mobile menu toggle
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

// Checklists: remember each box in this browser.
document.querySelectorAll('input.task-check[data-task]').forEach((box) => {
  const key = 'mockup-task:' + box.dataset.task;
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) box.checked = saved === '1';
  } catch (e) {}
  box.addEventListener('change', () => {
    try {
      localStorage.setItem(key, box.checked ? '1' : '0');
    } catch (e) {}
  });
});

// ---------- Roadmap pages (mockup only) ----------

function savedChecks(slug, total) {
  let done = 0;
  for (let i = 0; i < total; i++) {
    try { if (localStorage.getItem(`mockup-task:${slug}:${i}`) === '1') done++; } catch (e) {}
  }
  return done;
}

// Progress line under the page title.
const progressEl = document.querySelector('.phase-progress');
const pageBoxes = [...document.querySelectorAll('.task-panel input.task-check, .task-timeline input.task-check')];
function updatePhaseProgress() {
  if (!progressEl || !pageBoxes.length) return;
  const done = pageBoxes.filter((b) => b.checked).length;
  progressEl.innerHTML = `<span class="pp-bar"><span style="width:${(done / pageBoxes.length) * 100}%"></span></span>${done} of ${pageBoxes.length} done`;
}
pageBoxes.forEach((b) => b.addEventListener('change', updatePhaseProgress));
updatePhaseProgress();

// Roadmap cards show how much of each step is done.
document.querySelectorAll('.roadmap-card[data-slug], .rl-row[data-slug]').forEach((card) => {
  const total = Number(card.dataset.total) || 0;
  const done = savedChecks(card.dataset.slug, total);
  if (done > 0) {
    card.querySelector('.roadmap-progress').textContent = `${done} of ${total} done`;
    if (done === total) card.classList.add('is-complete');
  }
});

// ---------- Tree timeline + panels ----------
const tree = document.querySelector('.rm-tree');
const panelsHome = document.querySelector('.rm-panels');
if (tree && panelsHome) {
  const leaves = [...tree.querySelectorAll('.leaf')];
  const panels = [...document.querySelectorAll('.task-panel')];
  const mobile = window.matchMedia('(max-width: 820px)');
  let current = null;

  // On phones the open panel sits right under its leaf; on desktop it lives in the main column.
  function placePanel(panel) {
    const leaf = leaves.find((l) => l.dataset.n === panel.dataset.n);
    if (mobile.matches && leaf) leaf.appendChild(panel);
    else if (panel.parentElement !== panelsHome) panelsHome.appendChild(panel);
  }

  function select(n, { focus = false, scroll = false, remember = false } = {}) {
    const panel = document.getElementById('task-' + n);
    if (!panel) return;
    panels.forEach((p) => { if (p !== panel) { p.hidden = true; placePanel(p); } });
    panel.hidden = false;
    placePanel(panel);
    const target = leaves.find((l) => l.dataset.n === String(n));
    const wrap = target && target.closest('details.tree-repeat');
    if (wrap && !wrap.open) wrap.open = true;
    leaves.forEach((l) => {
      const on = l.dataset.n === String(n);
      l.classList.toggle('is-current', on);
      l.querySelector('.leaf-btn').setAttribute('aria-current', on ? 'step' : 'false');
    });
    current = String(n);
    // Only on clicks: setting the hash during page load makes the browser jump to it.
    if (remember) { try { history.replaceState(null, '', '#task-' + n); } catch (e) {} }
    if (scroll) {
      const target = mobile.matches ? leaves.find((l) => l.dataset.n === String(n)) : panel;
      target && target.scrollIntoView({ behavior: 'smooth', block: mobile.matches ? 'start' : 'nearest' });
    }
    if (focus) panel.querySelector('.panel-title')?.focus?.();
  }

  // The panel checkbox holds the saved state; the one in the list mirrors it.
  function syncDone() {
    panels.forEach((p) => {
      const box = p.querySelector('.task-check');
      const leaf = leaves.find((l) => l.dataset.n === p.dataset.n);
      if (!leaf) return;
      leaf.classList.toggle('is-done', !!(box && box.checked));
      const mirror = leaf.querySelector('.leaf-check');
      if (mirror && box) mirror.checked = box.checked;
    });
  }
  tree.addEventListener('change', (e) => {
    const m = e.target.closest('.leaf-check');
    if (!m) return;
    const box = document.querySelector(`#task-${m.dataset.mirror} .task-check`);
    if (box) { box.checked = m.checked; box.dispatchEvent(new Event('change')); }
  });

  tree.addEventListener('click', (e) => {
    const btn = e.target.closest('.leaf-btn');
    if (btn) select(btn.closest('.leaf').dataset.n, { scroll: mobile.matches, remember: true });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-select]');
    if (b) select(b.dataset.select, { scroll: true, remember: true });
  });
  panels.forEach((p) => p.querySelector('.task-check')?.addEventListener('change', syncDone));
  mobile.addEventListener?.('change', () => current && select(current));

  syncDone();
  const fromHash = (location.hash.match(/^#task-(\d+)$/) || [])[1];
  const firstOpen = panels.find((p) => !p.querySelector('.task-check')?.checked);
  select(fromHash || (firstOpen ? firstOpen.dataset.n : panels[0]?.dataset.n));
}

// ---------- Topic tabs under the header ----------
const topicBar = document.querySelector('.topic-bar');
if (topicBar) {
  const tabs = [...topicBar.querySelectorAll('.topic-tab')];
  const closeAll = (except) =>
    topicBar.querySelectorAll('.topic-tab[aria-expanded]').forEach((t) => {
      if (t === except) return;
      t.setAttribute('aria-expanded', 'false');
      document.getElementById(t.getAttribute('aria-controls')).hidden = true;
    });

  function applyFilter(cat) {
    tabs.forEach((t) => t.classList.toggle('is-active', (t.dataset.cat || t.dataset.filter) === cat || (cat === 'all' && t.dataset.filter === 'all')));
    document.querySelectorAll('.leaf').forEach((l) => { l.hidden = cat !== 'all' && l.dataset.category !== cat; });
    document.querySelectorAll('.tree-branch').forEach((b) => { b.hidden = !b.querySelector('.leaf:not([hidden])'); });
    const firstVisible = document.querySelector('.leaf:not([hidden]) .leaf-btn');
    const cur = document.querySelector('.leaf.is-current');
    if (firstVisible && (!cur || cur.hidden)) firstVisible.click();
  }

  topicBar.addEventListener('click', (e) => {
    const tab = e.target.closest('.topic-tab');
    if (tab && tab.dataset.filter === 'all') { closeAll(); applyFilter('all'); return; }
    if (tab && tab.hasAttribute('aria-expanded')) {
      const open = tab.getAttribute('aria-expanded') !== 'true';
      closeAll(tab);
      tab.setAttribute('aria-expanded', String(open));
      const menu = document.getElementById(tab.getAttribute('aria-controls'));
      menu.hidden = !open;
      if (open) {
        // Menus are positioned against the bar, so line each one up under its tab.
        const bar = topicBar.querySelector('.topic-bar-inner').getBoundingClientRect();
        const t = tab.getBoundingClientRect();
        const w = menu.offsetWidth;
        menu.style.left = Math.max(8, Math.min(t.left - bar.left, bar.width - w - 8)) + 'px';
      }
      return;
    }
    const filter = e.target.closest('.topic-filter');
    if (filter) { applyFilter(filter.dataset.filter); closeAll(); return; }
    if (e.target.closest('.topic-item')) closeAll();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.topic-bar')) closeAll(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  // If the tab row scrolls (narrow screens), keep the open menu under its tab.
  topicBar.querySelector('.topic-tabs').addEventListener('scroll', () => {
    const open = topicBar.querySelector('.topic-tab[aria-expanded="true"]');
    if (!open) return;
    const menu = document.getElementById(open.getAttribute('aria-controls'));
    const bar = topicBar.querySelector('.topic-bar-inner').getBoundingClientRect();
    const t = open.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(t.left - bar.left, bar.width - menu.offsetWidth - 8)) + 'px';
  });
}

// ---------- Major finder (Opportunities pages) ----------
document.querySelectorAll('[data-finder]').forEach((finder) => {
  const input = finder.querySelector('input[type="search"]');
  const colleges = [...finder.querySelectorAll('.finder-college')];
  const empty = finder.querySelector('.finder-empty');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let any = false;
    colleges.forEach((c) => {
      const collegeHit = q && c.dataset.college.includes(q);
      let hits = 0;
      c.querySelectorAll('.finder-major').forEach((m) => {
        const show = !q || collegeHit || m.dataset.name.includes(q);
        m.hidden = !show;
        if (show) hits++;
      });
      c.hidden = !!q && hits === 0;
      c.open = !!q && hits > 0;
      if (hits) any = true;
    });
    empty.hidden = !q || any;
    const wide = finder.querySelector('.finder-wide');
    if (wide) wide.hidden = !!q && !'all majors campus-wide any major'.includes(q);
  });
});
