import { mountRail } from '../src/ui/rail.js';
import { SCENES } from '../src/core/timeline.js';
import { theme } from '../src/theme.js';

function setup() {
  const root = document.createElement('nav'); const bar = document.createElement('div'); bar.innerHTML = '<i></i>';
  const onJump = vi.fn();
  return { root, bar, onJump, rail: mountRail(root, SCENES, theme.captions, onJump, bar) };
}
test('nine buttons, exactly one current, labelled from the captions', () => {
  const { root, rail } = setup();
  rail.update(0.3);
  expect(root.querySelectorAll('button').length).toBe(9);
  const current = root.querySelectorAll('button[aria-current="step"]');
  expect(current.length).toBe(1);
  expect(current[0].textContent).toBe('Sorting hub');
});
test('clicking a step asks to jump to that scene', () => {
  const { root, onJump } = setup();
  root.querySelectorAll('button')[6].click();
  expect(onJump).toHaveBeenCalledWith('port');
});
test('the phone progress bar follows p', () => {
  const { bar, rail } = setup();
  rail.update(0.5);
  expect(bar.firstElementChild.style.transform).toBe('scaleX(0.5)');
});
