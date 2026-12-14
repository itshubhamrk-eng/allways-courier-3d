import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mountMenu } from '../src/ui/menu.js';
import { closePanel } from '../src/ui/panel.js';

describe('phone menu', () => {
  let button, links, onRate;
  beforeEach(() => {
    closePanel();
    document.body.innerHTML = `<button id="b"></button><nav id="n"><a href="#about">About</a><a href="#services">Services</a><a href="#rates" data-open-rate>Rates</a></nav><div id="panel-root"></div>`;
    button = document.getElementById('b'); links = document.getElementById('n'); onRate = vi.fn();
    mountMenu(button, links, { onRate });
  });
  const dialog = () => document.querySelector('[role="dialog"]');

  it('opens a panel listing every top bar link with the same target', () => {
    expect(dialog()).toBeNull();
    button.click();
    const items = [...dialog().querySelectorAll('a')];
    expect(items.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['About', '#about'], ['Services', '#services'], ['Rates', '#rates']]);
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('closes when a section link is chosen and lets the link navigate', () => {
    button.click();
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    dialog().querySelector('a[href="#about"]').dispatchEvent(event);
    expect(dialog()).toBeNull();
    expect(event.defaultPrevented).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('hands the rates link to the rate panel instead of navigating', () => {
    button.click();
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    dialog().querySelector('a[href="#rates"]').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(onRate).toHaveBeenCalledTimes(1);
  });

  it('marks the button collapsed again when the panel is closed with Escape', () => {
    button.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog()).toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
