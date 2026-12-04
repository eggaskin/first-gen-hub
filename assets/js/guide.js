// Porting guide behavior: copy buttons, step checkboxes, progress bar.

const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function fallbackCopyText(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove();
  return ok;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return fallbackCopyText(text);
  }
}

// Copies an element's HTML (for pasting into a rich text editor) with a plain-text backup.
async function copyRich(el) {
  const html = el.innerHTML;
  const text = el.innerText;
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      }),
    ]);
    return true;
  } catch (e) {
    // Fallback: select the rendered content and copy it the old way (keeps formatting).
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    sel.removeAllRanges();
    return ok;
  }
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.copy-btn');
  if (!btn) return;
  let ok;
  if (btn.dataset.copyText !== undefined) {
    ok = await copyText(btn.dataset.copyText);
  } else {
    const el = document.querySelector(btn.dataset.copy);
    if (!el) return;
    ok = btn.dataset.mode === 'plain' ? await copyText(el.innerText) : await copyRich(el);
  }
  showToast(ok ? 'Copied' : "Couldn't copy. Select the text and copy it by hand.");
  if (ok) {
    btn.classList.add('copied');
    setTimeout(() => btn.classList.remove('copied'), 1200);
  }
});

// Step checkboxes + progress
const boxes = [...document.querySelectorAll('input.step-check[data-step]')];
const KEY = 'porting-guide:';

function updateProgress() {
  const done = boxes.filter((b) => b.checked).length;
  document.getElementById('progress-count').textContent = done;
  document.getElementById('progress-total').textContent = boxes.length;
  document.getElementById('progress-fill').style.width = boxes.length ? `${(done / boxes.length) * 100}%` : '0';
  boxes.forEach((b) => b.closest('.step, tr')?.classList.toggle('is-done', b.checked));
}

boxes.forEach((box) => {
  try {
    box.checked = localStorage.getItem(KEY + box.dataset.step) === '1';
  } catch (e) {}
  box.addEventListener('change', () => {
    try { localStorage.setItem(KEY + box.dataset.step, box.checked ? '1' : '0'); } catch (e) {}
    updateProgress();
  });
});

document.getElementById('progress-reset').addEventListener('click', () => {
  boxes.forEach((b) => {
    b.checked = false;
    try { localStorage.removeItem(KEY + b.dataset.step); } catch (e) {}
  });
  updateProgress();
});

updateProgress();
