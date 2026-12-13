import * as THREE from 'three';
import { sceneAt, activeScenes } from './timeline.js';
import { createParcel } from './parcel.js';
import { createRig } from './camera-rig.js';
import { makeContext } from '../scenes/context.js';

const REST_FOG = [40, 190];
const REST_KEYS = [{ t: 0, offset: [6, 3, 9], look: [0, 0.4, 0] }, { t: 1, offset: [6, 3, 9], look: [0, 0.4, 0] }];

/**
 * Drives the whole 3D journey from one number, p (0..1).
 * Scenes are built the first time the camera comes near and hidden when it is far.
 */
export function createJourney({ stage, sky, theme, scenes }) {
  const parcel = createParcel(theme);
  stage.scene.add(parcel.group);
  const rig = createRig(stage.camera);
  const instances = [];
  let p = 0;

  function ensure(i) {
    if (instances[i] || !scenes[i]) return instances[i];
    const instance = scenes[i].build(makeContext({ theme, tier: stage.tier, sky }));
    instance.group.name = scenes[i].id;
    stage.scene.add(instance.group);
    return (instances[i] = instance);
  }

  const journey = {
    parcel, instances,
    get p() { return p; },
    setProgress(value) { p = value; },
    /** Drop every built scene so it is rebuilt at the current tier. */
    rebuild() {
      instances.forEach((inst) => { if (inst) stage.scene.remove(inst.group); });
      instances.length = 0;
    },
    frame(time) {
      const { index, t } = sceneAt(p);
      const active = activeScenes(p);
      active.forEach(ensure);
      instances.forEach((inst, i) => { if (inst) inst.group.visible = active.includes(i); });
      sky.update(p, parcel.group.position);        // first, so scenes read this frame's night level
      instances[index - 1]?.update(1, time);
      instances[index + 1]?.update(0, time);
      const current = instances[index];
      if (current) {
        current.update(t, time);
        current.parcel(t, parcel.group.position);
        parcel.setDelivered(current.delivered ? current.delivered(t) : 0);
        const fog = current.fog ? current.fog(t) : REST_FOG;      // a scene may open the fog, e.g. for a high map view
        if (stage.scene.fog) { stage.scene.fog.near = fog[0]; stage.scene.fog.far = fog[1]; }
      } else {
        parcel.group.position.set(0, 0.35, 0);
      }
      parcel.update(time);
      rig.update(parcel.group.position, current?.cameraKeys ?? REST_KEYS, t, time, stage.portrait);
    },
  };
  return journey;
}
