// Phone menu: the top bar links are hidden on narrow screens, so one button opens them in a panel.
import { openPanel, closePanel, el } from './panel.js';

export function mountMenu(button, links, { onRate } = {}) {
  button.addEventListener('click', () => {
    const list = el('nav', 'menu-list');
    list.setAttribute('aria-label', 'Sections');
    for (const source of links.querySelectorAll('a')) {
      const a = el('a', '', source.textContent);
      a.setAttribute('href', source.getAttribute('href'));
      const rate = source.hasAttribute('data-open-rate');
      a.addEventListener('click', (e) => {
        closePanel();
        if (rate) { e.preventDefault(); onRate?.(); }
      });
      list.append(a);
    }
    button.setAttribute('aria-expanded', 'true');
    openPanel('Menu', list, { onClose: () => button.setAttribute('aria-expanded', 'false') });
  });
}
