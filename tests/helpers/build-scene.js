import { makeContext } from '../../src/scenes/context.js';
import { theme } from '../../src/theme.js';
import { TIERS } from '../../src/core/quality.js';

/** Build a scene module the way the journey does, with a sky that stays at a fixed night level. */
export function buildScene(module, { tier = 'high', night = 0 } = {}) {
  const sky = { night, registerNight(target) { return target; } };
  return module.build(makeContext({ theme, tier: TIERS[tier], sky }));
}
export const worldPos = (object, local) => { object.updateWorldMatrix(true, false); return local.clone().applyMatrix4(object.matrixWorld); };
