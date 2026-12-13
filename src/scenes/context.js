import * as materials from '../kit/materials.js';
import * as primitives from '../kit/primitives.js';
import { textTexture, windowTexture } from '../kit/text-texture.js';
import { person } from '../kit/people.js';
import * as vehicles from '../vehicles/index.js';

/** Everything a scene's build() receives. */
export function makeContext({ theme, tier, sky }) {
  return { theme, tier, sky, kit: { materials, primitives, textTexture, windowTexture, person }, vehicles };
}
