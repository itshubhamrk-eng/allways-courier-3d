// One modal panel at a time. Focus moves in, is kept in, and goes back where it was on close.
let open = null;

const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };
export { el };

export function closePanel() {
  if (!open) return;
  const { backdrop, onKey, returnTo, onClose } = open; open = null;
  document.removeEventListener('keydown', onKey, true);
  backdrop.remove();
  document.documentElement.classList.remove('panel-open');
  if (returnTo && document.contains(returnTo)) returnTo.focus();
  onClose?.();
}

export function openPanel(title, content, { onClose } = {}) {
  const returnTo = open ? open.returnTo : document.activeElement;
  if (open) { const keep = open; open = null; document.removeEventListener('keydown', keep.onKey, true); keep.backdrop.remove(); keep.onClose?.(); }
  const root = document.getElementById('panel-root') ?? document.body;
  const backdrop = el('div', 'panel-backdrop'), dialog = el('div', 'panel'), head = el('div', 'panel-head'), h = el('h2', '', title), close = el('button', 'panel-close', '×');
  h.id = 'panel-title'; close.type = 'button'; close.setAttribute('aria-label', 'Close');
  dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); dialog.setAttribute('aria-labelledby', 'panel-title'); dialog.tabIndex = -1;
  head.append(h, close); dialog.append(head, content); backdrop.append(dialog); root.append(backdrop);
  close.addEventListener('click', closePanel);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closePanel(); });
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll('button, input, textarea, select, a[href]')].filter((n) => !n.disabled);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey, true);
  document.documentElement.classList.add('panel-open');
  open = { backdrop, onKey, returnTo, onClose };
  (dialog.querySelector('input, textarea') ?? dialog).focus();
}
