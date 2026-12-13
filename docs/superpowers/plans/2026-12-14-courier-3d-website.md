# Courier 3D Pitch Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the ARROVA pitch home page: a nine-scene, scroll-driven live 3D parcel journey with working demo Track and Get rate panels, a closing section, quality tiers and a stills fallback.

**Architecture:** One static page. A sticky WebGL canvas sits inside a tall `#journey` wrapper; scroll position inside the wrapper becomes a single number `p` (0 to 1). Everything in 3D is a pure function of `p` and clock time: a timeline maps `p` to a scene and local progress `t`; each scene module builds its own objects and exposes `update(t, time)`, a parcel path and camera keyframes. All text, panels and the closing section are ordinary HTML on top. One `theme.js` holds brand, copy and demo data.

**Tech Stack:** Three.js 0.170, Vite 6, Vitest 2 (jsdom), `@fontsource-variable/outfit`. No framework. No other runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-14-courier-3d-website-design.md` (read it first; this plan argues from it).

**Reference only:** `/Users/softech/software/courier-3d-spike/main.js` is the approved throwaway sample of scenes 1 to 4. Read it for feel, light values and the camera-follows-parcel idea. Copy no files from it.

## Global Constraints

- Project root: `/Users/softech/software/courier-3d-website/`. It is not yet a git repository; Task 1 runs `git init`.
- Zero external network requests at runtime. Fonts, scripts and images are all bundled or in `public/`.
- No downloaded 3D models or textures. All geometry and textures are made in code.
- Brand values (name, colours, logo text, captions, demo data, numbers) appear only in `src/theme.js`. The strings `ARROVA`, `#ff5a1f` and `#18225a` must not appear in any other file under `src/` or in `index.html` (page title and text are filled from the theme at boot).
- Placeholder brand: name `ARROVA`, brand `#ff5a1f`, ink `#18225a`, paper `#ffffff`.
- All 3D state is a pure function of `(p, time)`. No scene may accumulate state from previous frames (wheel rotation is derived from distance travelled at `p`, not from deltas).
- Vehicles face +X, sit on y = 0, origin at their centre on the ground.
- The parcel never teleports: position is continuous across every scene boundary.
- English only. Currency symbol `₹`.
- Browsers: current Chrome, Edge, Safari desktop; Chrome on Android; Safari on iPhone.
- Performance: 60 fps recent laptop; 30 fps or better mid-range Android at Low tier; JS and CSS under about 1.5 MB before fonts.
- Content (captions, track, rate, closing section) is real HTML, keyboard reachable.
- Commit after every task with a conventional message (`feat:`, `test:`, `chore:`).

## Review Focus

1. **Jumping around the journey** (rail click, scrollbar drag from scene 1 to scene 8 and back): every object must be exactly where it would be had the visitor scrolled there slowly. Pinned by `assertPure` in every scene test (Task 3 helper, used in Tasks 6 to 10).
2. **Bad tracking input** (empty, spaces, lower case, 500 characters, `<img onerror>`): trimmed, case-insensitive, rendered as text never as HTML, friendly "try one of these" answer. Pinned in Task 11.
3. **Bad rate input** (weight 0, negative, 99999, letters; PIN with 5 digits or spaces; same PIN both ends): per-field message, never `NaN` or `₹undefined`. Pinned in Task 11.
4. **Resize or phone rotation mid-journey**: canvas, camera aspect and caption layout follow at once; portrait uses the wider field of view and centred subject. Pinned in Task 2 (resize unit test) and Task 5 (portrait check).
5. **WebGL lost, missing, or reduced motion requested** (phone backgrounds the tab, old device): visitor sees stills with the same captions and working Track and Get rate, never a blank canvas. Pinned in Tasks 2 and 13.

---

## File Structure

```
courier-3d-website/
  index.html                 page shell: top bar, #journey (canvas, captions, rail), #closing, panel root
  garage.html                dev-only page: every vehicle and person on a turntable
  vite.config.js             two entry pages, vitest config (jsdom)
  public/stills/scene-1.jpg … scene-9.jpg   captured fallback images (Task 13)
  src/
    theme.js                 brand, colours, captions, numbers, demo tracking, demo rates
    main.js                  boot: theme to CSS, pick tier, mount 3D or stills, mount UI
    styles.css
    core/math.js             clamp01, lerp, ss, easeOut, lerpStops, arc
    core/timeline.js         SCENES, sceneAt, progressOf, nightAmount, activeScenes
    core/quality.js          TIERS, pickTier, FrameGovernor
    core/scroll.js           progressFromRect
    core/stage.js            renderer, composer, resize, tier switch
    core/sky.js              sky, fog, sun, hemisphere, night-light registry
    core/camera-rig.js       camera = parcel + keyframed offset
    core/parcel.js           the glowing parcel
    core/journey.js          orchestrator: builds scenes lazily, drives everything from p
    kit/materials.js         paint, glass, metal, glow
    kit/primitives.js        roundedBox, wheel, blobShadow, strip
    kit/text-texture.js      canvas text to texture (only file touching 2D canvas)
    kit/people.js            person with poses
    vehicles/scooter.js van.js truck.js train.js plane.js ship.js
    scenes/doorstep.js city.js hub.js highway.js rail.js airport.js port.js network.js delivered.js
    scenes/index.js          ordered list of scene modules
    data/tracking.js         lookupTracking
    data/rates.js            quoteRates
    ui/captions.js rail.js panel.js track.js rate.js closing.js stills.js
  tests/
    helpers/scene-checks.js  assertPure, assertGrounded, assertSightline, assertJoins
    *.test.js                one per module named below
```

---

### Task 1: Project, theme, math and timeline

**Files:**
- Create: `package.json`, `vite.config.js`, `.gitignore`, `index.html` (bare), `src/theme.js`, `src/core/math.js`, `src/core/timeline.js`
- Test: `tests/math.test.js`, `tests/timeline.test.js`, `tests/theme.test.js`

**Interfaces:**
- Produces:
  - `math.js`: `clamp01(x)`, `lerp(a, b, t)`, `ss(a, b, x)` (smoothstep, clamped), `easeOut(t)` (cubic), `lerpStops(stops: Array<[p, THREE.Color]>, p, out: THREE.Color): THREE.Color`, `arc(a: Vector3, b: Vector3, t, lift, out: Vector3): Vector3` (smooth lerp plus `sin(πt) * lift` on y).
  - `timeline.js`: `SCENES: Array<{ id, from, to }>`, `sceneAt(p): { index, id, t }`, `progressOf(id, t = 0): number`, `nightAmount(p): number`, `activeScenes(p): number[]`.
  - `theme.js`: `export const theme = { name, logoText, currency, colors: { brand, ink, paper, ok }, captions: Array<{ id, step, title, body }>, numbers: Array<{ label, value }>, services: Array<{ id, title, body }>, demo: { tracking, rates } }` and `applyTheme(theme, rootEl)` (sets `--brand`, `--ink`, `--paper`, `--ok` and `document.title`).

- [ ] **Step 1: Scaffold.** `git init`; `npm init -y`; install `three@0.170`, `@fontsource-variable/outfit`; dev: `vite@6`, `vitest@2`, `jsdom`. Scripts: `dev`, `build`, `preview`, `test` (`vitest run`). `.gitignore`: `node_modules`, `dist`. `vite.config.js`: `build.rollupOptions.input` = `index.html` and `garage.html`; `test.environment = 'jsdom'`.

- [ ] **Step 2: Write failing tests.**

```js
// tests/timeline.test.js
const ids = ['doorstep','city','hub','highway','rail','airport','port','network','delivered'];
const bounds = [0, 0.10, 0.22, 0.36, 0.47, 0.57, 0.70, 0.81, 0.90, 1];
test('nine contiguous scenes with fixed bounds', () => {
  expect(SCENES.map(s => s.id)).toEqual(ids);
  SCENES.forEach((s, i) => { expect(s.from).toBe(bounds[i]); expect(s.to).toBe(bounds[i + 1]); });
});
test('sceneAt', () => {
  expect(sceneAt(0)).toEqual({ index: 0, id: 'doorstep', t: 0 });
  expect(sceneAt(1)).toEqual({ index: 8, id: 'delivered', t: 1 });
  expect(sceneAt(0.10).index).toBe(1);
  expect(sceneAt(0.29).t).toBeCloseTo(0.5);
  expect(sceneAt(-3).index).toBe(0); expect(sceneAt(7).index).toBe(8);
});
test('progressOf inverts sceneAt', () => { expect(progressOf('hub', 0.5)).toBeCloseTo(0.29); });
test('night', () => {
  expect(nightAmount(0)).toBe(0); expect(nightAmount(0.3)).toBe(1);
  expect(nightAmount(0.5)).toBe(1); expect(nightAmount(0.75)).toBe(0); expect(nightAmount(1)).toBe(0);
});
test('activeScenes is current plus neighbours', () => {
  expect(activeScenes(0)).toEqual([0, 1]); expect(activeScenes(0.3)).toEqual([1, 2, 3]); expect(activeScenes(1)).toEqual([7, 8]);
});
```

```js
// tests/math.test.js: ss(0,1,-1)===0, ss(0,1,2)===1, ss(0,1,.5)===.5; lerp(2,4,.5)===3; easeOut(0)===0, easeOut(1)===1, easeOut(.5)>.5;
// arc(a,b,0)=a, arc(a,b,1)=b, arc(a,b,.5).y === (a.y+b.y)/2 + lift; lerpStops clamps below first and above last stop.
// tests/theme.test.js: theme.captions has 9 entries whose ids equal SCENES ids in order, each with non-empty step/title/body;
// colors.brand === '#ff5a1f', colors.ink === '#18225a'; applyTheme sets --brand on the element and document.title contains theme.name.
```

- [ ] **Step 3: Run `npm test`.** Expected: FAIL, modules not found.
- [ ] **Step 4: Implement the three modules.** `nightAmount(p) = ss(0.08, 0.2, p) * (1 - ss(0.5, 0.72, p))`. Caption copy: write nine captions in the sample's tone (short, warm, confident; step label like `01 · Doorstep pickup`); the first four may reuse the sample's wording.
- [ ] **Step 5: Run `npm test`.** Expected: PASS.
- [ ] **Step 6: Commit** `chore: scaffold project with theme, math and timeline`.

---

### Task 2: Stage, sky, quality tiers, scroll shell

**Files:**
- Create: `src/core/quality.js`, `src/core/scroll.js`, `src/core/stage.js`, `src/core/sky.js`, `src/styles.css`, `src/main.js`
- Modify: `index.html`
- Test: `tests/quality.test.js`, `tests/scroll.test.js`

**Interfaces:**
- Consumes: Task 1 exports.
- Produces:
  - `quality.js`: `TIERS = { high: { pixelRatio: 2, shadows: 'soft', shadowMap: 2048, bloom: 0.6, density: 1 }, medium: { pixelRatio: 1.5, shadows: 'soft', shadowMap: 1024, bloom: 0.4, density: 0.75 }, low: { pixelRatio: 1, shadows: 'blob', shadowMap: 0, bloom: 0, density: 0.5 } }`; `pickTier({ webgl, cores, mobile, reducedMotion }): 'high' | 'medium' | 'low' | 'stills'`; `class FrameGovernor { constructor({ onDowngrade, windowMs = 3000, minFps = 28 }); tick(nowMs) }`.
  - `scroll.js`: `progressFromRect({ top, height }, viewportHeight): number` = `clamp01(-top / (height - viewportHeight))`.
  - `stage.js`: `createStage(canvas, tierName): { renderer, scene, camera, tier, setTier(name), resize(w, h), render() }`. Camera fov 42 landscape, 62 when `w < h`.
  - `sky.js`: `createSky(stage): { update(p), registerNight(target, max) }`. `target` is a material (drives `emissiveIntensity`) or a light (drives `intensity`); value = `nightAmount(p) * max`.
  - Page: `#journey` is `1200vh` tall; canvas and overlays are `position: sticky; top: 0; height: 100vh` inside it; `#closing` follows in normal flow.

- [ ] **Step 1: Write failing tests.**

```js
// tests/quality.test.js
expect(pickTier({ webgl: false, cores: 8, mobile: false, reducedMotion: false })).toBe('stills');
expect(pickTier({ webgl: true, cores: 8, mobile: false, reducedMotion: true })).toBe('stills');
expect(pickTier({ webgl: true, cores: 4, mobile: true, reducedMotion: false })).toBe('low');
expect(pickTier({ webgl: true, cores: 8, mobile: true, reducedMotion: false })).toBe('medium');
expect(pickTier({ webgl: true, cores: 4, mobile: false, reducedMotion: false })).toBe('medium');
expect(pickTier({ webgl: true, cores: 8, mobile: false, reducedMotion: false })).toBe('high');
// governor: ticks every 50 ms (20 fps) for 3100 ms -> onDowngrade called exactly once; ticks every 16 ms for 5000 ms -> never called;
// after a downgrade the window restarts (another 3100 ms of 20 fps -> second call).
// tests/scroll.test.js
expect(progressFromRect({ top: 0, height: 9600 }, 800)).toBe(0);
expect(progressFromRect({ top: -4400, height: 9600 }, 800)).toBe(0.5);
expect(progressFromRect({ top: -99999, height: 9600 }, 800)).toBe(1);
expect(progressFromRect({ top: 300, height: 9600 }, 800)).toBe(0);
```

- [ ] **Step 2: Run tests.** Expected: FAIL.
- [ ] **Step 3: Implement `quality.js` and `scroll.js`; run tests.** Expected: PASS.
- [ ] **Step 4: Implement `stage.js` and `sky.js`.** Renderer: antialias, ACES tone mapping, exposure 1.05, PCF soft shadows when tier says `soft`. Composer: RenderPass, UnrealBloomPass (threshold 0.92, radius 0.5, strength from tier, pass disabled when 0), OutputPass. Sky stops by `p` (background and fog share one colour): `0 #ffb877`, `0.12 #e8788a`, `0.22 #0b1030`, `0.50 #0b1030`, `0.57 #27305f`, `0.66 #f08a6b`, `0.76 #ffd3a1`, `0.88 #bfe6ff`, `1 #cfeeff`. Sun intensity `lerp(2.4, 0.35, night)`, hemisphere `lerp(0.9, 0.22, night)`. Sun and its shadow box follow a focus point passed to `update`.
- [ ] **Step 5: Implement `main.js` boot and page shell.** Import Outfit from `@fontsource-variable/outfit`. Call `applyTheme`. Detect `webgl` by trying a context on a scratch canvas; `mobile` = `matchMedia('(pointer: coarse)')`; `reducedMotion` from media query. For now render an empty scene with a ground plane and a test cube; scroll drives `sky.update(p)`. Listen for `resize` and `orientationchange`. On `webglcontextlost` call `preventDefault()` and add class `no3d` to `<html>` (Task 13 fills in the stills). Show a brand-colour loading screen (logo text and a thin progress line) from first paint until the first 3D frame has rendered, then fade it out.
- [ ] **Step 6: Verify in browser.** `npm run dev`. Scroll top to bottom: background runs gold, pink, navy, blue, peach, light blue with no banding or jumps; closing placeholder appears after the journey; resize the window narrow and the cube stays undistorted. No console errors.
- [ ] **Step 7: Commit** `feat: stage, sky cycle, quality tiers and scroll shell`.

---

### Task 3: Kit, parcel, camera rig, scene contract and test helpers

**Files:**
- Create: `src/kit/materials.js`, `src/kit/primitives.js`, `src/kit/text-texture.js`, `src/core/parcel.js`, `src/core/camera-rig.js`, `src/core/journey.js`, `src/scenes/index.js`, `tests/helpers/scene-checks.js`
- Test: `tests/kit.test.js`, `tests/camera-rig.test.js`, `tests/scene-checks.test.js`

**Interfaces:**
- Produces:
  - `materials.js`: `paint(color, opts?)`, `glass(opts?)`, `metal(color?)`, `glow(color, intensity)`; all return `MeshStandardMaterial`.
  - `primitives.js`: `roundedBox(w, h, d, radius, material): Mesh`, `wheel(radius, width): Group` (rotates about local z), `blobShadow(w, d): Mesh`, `strip(length, width, material): Mesh`. Every mesh sets `castShadow` and `receiveShadow`.
  - `text-texture.js`: `textTexture(text, { w = 512, h = 128, bg, fg, accent, font = 84 }): CanvasTexture`.
  - `parcel.js`: `createParcel(theme): { group, setDelivered(a: 0..1), update(time) }` (brand glow, white tape band, pulsing ring, point light; ring and glow lerp to `theme.colors.ok` as `a` goes to 1).
  - `camera-rig.js`: `createRig(camera): { update(parcelPos: Vector3, keys: CamKey[], t, time, portrait: boolean) }`, `sampleKeys(keys, t): { offset: Vector3, look: Vector3 }`. `CamKey = { t, offset: [x, y, z], look: [x, y, z] }`; `look` is added to the parcel position to get the look-at point. A small idle drift (under 0.3 m, from `time`) keeps the shot alive when scrolling stops. In portrait, `look` x is forced to 0 and offset is scaled 1.25.
  - **Scene contract** (every file in `src/scenes/` default-exports this):
    ```js
    { id: string,                       // matches SCENES
      build(ctx): SceneInstance }       // ctx = { theme, tier, sky, kit: { materials, primitives, textTexture, person }, vehicles }
    // SceneInstance = {
    //   group: THREE.Group,            // everything the scene owns
    //   update(t, time): void,         // t = local 0..1; pure
    //   parcel(t, out: Vector3): Vector3,
    //   cameraKeys: CamKey[],          // sorted by t, first t = 0, last t = 1
    //   carriers: THREE.Object3D[],    // objects allowed between camera and parcel (the vehicle holding it)
    //   delivered?(t): number }        // optional, 0..1; journey passes it to parcel.setDelivered (default 0)
    ```
  - `journey.js`: `createJourney({ stage, sky, theme, scenes }): { setProgress(p), frame(time), jumpTo(id), instances }`. Builds a scene the first time it enters `activeScenes(p)`; sets `group.visible` only for active scenes; each frame calls `update(t, time)` on the current scene and also on the previous scene with `t = 1` and the next with `t = 0`, so neighbours rest in their boundary pose.
  - `window.__journey = { set(p), get p(), stage, tier, setTier(name), sceneAt }` in dev builds.
  - `scene-checks.js`: `assertPure(instance)`, `assertGrounded(instance)` (parcel y > 0 for 21 samples of t), `assertSightline(instance, camera)` (for 21 samples: ray from camera to parcel hits nothing nearer than `distance - 1.5` except descendants of `carriers` and objects with `userData.seeThrough`), `assertJoins(a, b)` (`a.parcel(1)` and `b.parcel(0)` within 0.01).

- [ ] **Step 1: Write failing tests.** `tests/kit.test.js` mocks `text-texture.js` (`vi.mock`) and asserts: `roundedBox(2,1,1,0.1,m)` bounding box is 2×1×1 within 0.001; `wheel(0.4, 0.3)` bounding box height 0.8; `createParcel(theme)` group has a `PointLight` and `setDelivered(1)` makes the body's emissive equal `theme.colors.ok`. `tests/camera-rig.test.js`: `sampleKeys` at a key returns that key exactly, halfway between two keys returns the smooth-stepped midpoint, before first and after last clamps; portrait forces look x to 0. `tests/scene-checks.test.js`: a hand-written fake instance that keeps a frame counter fails `assertPure`; one with a wall between camera and parcel fails `assertSightline`; a clean fake passes all four.
- [ ] **Step 2: Run tests.** Expected: FAIL.
- [ ] **Step 3: Implement kit, parcel, rig, helpers.** `assertPure`: call `update(0.7, 0)`, record world positions and quaternions of every object in `group`, then `update(0.1, 0)`, `update(0.95, 0)`, `update(0.7, 0)`, compare within 1e-6.
- [ ] **Step 4: Implement `journey.js` with `scenes/index.js` exporting an empty array;** wire into `main.js` replacing the test cube. With no scenes, the parcel sits at the origin and the rig uses a default key.
- [ ] **Step 5: Run tests.** Expected: PASS. Dev page shows the glowing parcel on the ground, camera drifting gently.
- [ ] **Step 6: Commit** `feat: kit, parcel, camera rig, journey orchestrator and scene test helpers`.

---

### Task 4: Vehicles and people

**Files:**
- Create: `src/vehicles/scooter.js`, `van.js`, `truck.js`, `train.js`, `plane.js`, `ship.js`, `src/vehicles/index.js`, `src/kit/people.js`, `garage.html`, `src/garage.js`
- Test: `tests/vehicles.test.js`, `tests/people.test.js`

**Interfaces:**
- Consumes: kit from Task 3, `theme`.
- Produces: each vehicle file exports `create<Name>(theme, tier): Group` with
  `userData = { length: number, parcelSlot: Vector3 /* local */, roll(distance: number): void, setNight(a: 0..1): void }`.
  Extra: van `userData.setGlass(a)` (cargo body opacity 1 to 0.2, logo panel to 0.55); truck `userData.setGlass(a)` likewise; train = locomotive plus three flat wagons with containers, `userData.containerSlot`; plane `userData.setGear(a)`, `userData.setDoor(a)`; ship `userData.containerSlots: Vector3[]`. `vehicles/index.js` re-exports all six.
  `people.js`: `person({ pose: 'stand' | 'ride' | 'hand' | 'receive' | 'wave', jacket, skin? }): Group` with `userData.animate(time)` (small breathing and arm motion only).

- [ ] **Step 1: Write failing tests.** For each of the six vehicles (text-texture mocked):

```js
const v = create(theme, TIERS.high); const box = new THREE.Box3().setFromObject(v); const size = box.getSize(new THREE.Vector3());
expect(Math.abs(box.min.y)).toBeLessThan(0.03);                 // sits on the ground
expect(size.x).toBeGreaterThan(size.z);                         // long axis is X
expect(size.x).toBeCloseTo(v.userData.length, 0);
expect(box.containsPoint(v.userData.parcelSlot.clone().add(v.position))).toBe(true);
v.userData.roll(1); const a = snapshot(v); v.userData.roll(1); expect(snapshot(v)).toEqual(a);   // roll is absolute, not additive
```

Sizes (metres, ±15%): scooter 1.9, van 4.8, truck 9.5, train 48, plane 30, ship 70. Low tier: `create(theme, TIERS.low)` has no more than 60% of the high tier's mesh count. People: each pose returns a group 1.6 to 1.85 tall on y = 0; `animate(0)` then `animate(5)` then `animate(0)` restores the same pose.

- [ ] **Step 2: Run tests.** Expected: FAIL.
- [ ] **Step 3: Build the six vehicles and the person.** Style per spec section 8: rounded bodies (`roundedBox`, extruded profiles for cab, fuselage and hull), wheel arches, mirrors, grille, reflective glass, brand livery and a logo panel from `textTexture(theme.logoText)`; rider and driver figures where visible. Headlights and tail-lights are `glow` materials plus, on van and truck, one spotlight; all driven by `setNight`.
- [ ] **Step 4: Build `garage.html`:** all vehicles and five people poses in a row on a turntable, a day/night slider calling `setNight`, a glass slider, a tier dropdown.
- [ ] **Step 5: Run tests (PASS), then verify in browser** at `/garage.html`: each vehicle reads clearly as what it is from every angle, livery and logo legible, nothing blown out at night, no z-fighting. Compare with the sample's box vehicles: these must look designed, not blocky.
- [ ] **Step 6: Commit** `feat: vehicle library, people and garage page`.

---

### Task 5: Overlay UI: top bar, captions, journey rail

**Files:**
- Create: `src/ui/captions.js`, `src/ui/rail.js`
- Modify: `index.html`, `src/styles.css`, `src/main.js`
- Test: `tests/captions.test.js`, `tests/rail.test.js`

**Interfaces:**
- Consumes: `SCENES`, `sceneAt`, `progressOf`, `theme.captions`.
- Produces: `captionOpacity(from, to, p): number` (fade 0.015 in and out; the last scene does not fade out at `p = 1`); `mountCaptions(root, captions): { update(p) }`; `mountRail(root, scenes, captions, onJump: (id) => void): { update(p) }` (nine buttons, current has `aria-current="step"`; under 720 px wide the rail is hidden and a 3 px progress bar at the top shows `p`). Top bar: logo text from theme, four anchor links to `#closing`, Track form and Get rate button (inert until Task 11). Scroll hint visible only while `p < 0.01`.

- [ ] **Step 1: Write failing tests.**

```js
expect(captionOpacity(0.10, 0.22, 0.16)).toBe(1);
expect(captionOpacity(0.10, 0.22, 0.10)).toBe(0);
expect(captionOpacity(0.10, 0.22, 0.22)).toBe(0);
expect(captionOpacity(0.90, 1, 1)).toBe(1);
// rail: after update(0.3) exactly one button has aria-current and its text is the hub caption's step; clicking the 7th button calls onJump('port').
// captions: nine <section> elements with <h2>; none contains the brand name literal from outside theme.
```

- [ ] **Step 2: Run tests (FAIL), implement, run tests (PASS).** `onJump` scrolls the window to the scroll offset for `progressOf(id, 0.02)` with smooth behaviour.
- [ ] **Step 3: Verify in browser** at 1280×800 and 375×812: captions bottom-left on desktop and bottom-centre on phone, readable over both the lightest (`p = 0.95`) and darkest (`p = 0.3`) sky; rail jumps land on the right scene label; Tab reaches logo, links, track field, buttons and rail in order.
- [ ] **Step 4: Commit** `feat: top bar, captions and journey rail`.

---

### Tasks 6 to 10: Scenes

Each scene task follows the same steps. Only content differs.

**Steps for every scene file:**

- [ ] **Step A: Write the failing test** `tests/scene-<id>.test.js`: build the instance with `TIERS.high` (text-texture mocked), then `assertPure`, `assertGrounded`, `assertSightline` (camera placed by the rig for each sample), `cameraKeys` sorted with first `t = 0` and last `t = 1`, and `assertJoins(previousScene, thisScene)` against the already built previous scene (skip for doorstep). Add the scene-specific assertions listed in the task.
- [ ] **Step B: Run the test.** Expected: FAIL.
- [ ] **Step C: Build the scene** to the contract in Task 3 and add it to `scenes/index.js`. Register every lit window, lamp, sign and vehicle light with `ctx.sky.registerNight`. Multiply background-object counts by `ctx.tier.density`. Keep tall objects off the camera's side of the route.
- [ ] **Step D: Run the test.** Expected: PASS.
- [ ] **Step E: Verify in browser** with `__journey.set(p)` at the scene's `from + 0.005`, middle, and `to - 0.005`, at 1280×800 and 375×812: parcel visible, subject right of centre on desktop and centred on phone, caption not covering the subject, no blown-out light, no object popping in or out at either boundary while scrolling slowly across it in both directions.
- [ ] **Step F: Commit** `feat: <id> scene`.

Scene origins along X (so neighbours join): doorstep 0, city 30 to 95, hub 100 to 140, highway 140 to 330, rail 330 to 470, airport 470 to 620, port 620 to 760 (the flight covers 520 to 700 in the air), network view above the whole strip, delivered 800 to 860.

### Task 6: Doorstep and City (the quality bar)

**Files:** Create `src/scenes/doorstep.js`, `src/scenes/city.js`; tests as above.

- **Doorstep (0 to 0.10):** house with lit windows, fence, trees, a customer (`receive` pose at the door). Scooter arrives (t 0 to 0.45), parcel arcs from doorstep into the scooter box (t 0.45 to 0.7), scooter rides off toward +X (t 0.7 to 1). Extra assertion: `parcel(0)` is at the door and `parcel(1)` equals the scooter's `parcelSlot` in world space at `t = 1`.
- **City (0.10 to 0.22):** scooter meets a parked van (t 0 to 0.25), parcel arcs into the van (t 0.25 to 0.4), van `setGlass` goes to 1 (t 0.35 to 0.5), van drives three blocks of buildings with window textures, street lamps and light pools under them, crossing traffic of two other vans. Extra assertion: van `setGlass` value is 0 at `t = 0.2` and 1 at `t = 0.6`.
- These two scenes set the visual bar for all others. After Step E, stop and show the owner before continuing to Task 7.

### Task 7: Hub

**Files:** Create `src/scenes/hub.js`.

- **Hub (0.22 to 0.36):** building with brand sign and five docks; van backs to a dock (t 0 to 0.2); camera passes through the open dock door (the wall section around that door has `userData.seeThrough`); inside: three conveyor belts with a dozen moving boxes (positions from `(time + offset) % length`), a scanner arch that flashes as the parcel passes (flash is a function of `t`), a forklift moving a pallet, two staff (`stand`, `wave`); parcel rides the belt (t 0.25 to 0.75) to a truck bay and arcs into a truck (t 0.75 to 0.9); truck `setGlass(1)` and pulls out (t 0.9 to 1). Extra assertions: parcel x increases monotonically for t in 0.25 to 0.75; scanner glow intensity peaks within 0.02 of the `t` where the parcel is under the arch.

### Task 8: Highway and Rail

**Files:** Create `src/scenes/highway.js`, `src/scenes/rail.js`.

- **Highway (0.36 to 0.47):** two-lane highway, crash barriers, reflective posts and distance boards passing, hills on the far side, convoy of three trucks (the middle one carries the parcel), oncoming headlights in the other lane. Deep night: headlight cones and tail-light glow carry the shot. Extra assertion: parcel speed (dx/dt) at `t = 0.5` is at least twice the city scene's van speed.
- **Rail (0.47 to 0.57):** road runs beside a track; at a rail yard a reach-stacker lifts the truck's container onto a wagon (t 0 to 0.3, parcel glow visible through the container side, which is `seeThrough`); train crosses a truss bridge over a river with reflections of its lights (t 0.3 to 0.85); arrives at the airport cargo siding (t 0.85 to 1). Sky is pre-dawn blue.

### Task 9: Airport and Port

**Files:** Create `src/scenes/airport.js`, `src/scenes/port.js`.

- **Airport (0.57 to 0.70):** apron with a cargo plane, `setDoor(1)`, a loader lifts the container in (t 0 to 0.3); door closes; take-off roll with runway edge lights (t 0.3 to 0.5), `setGear(0)`; climb through a cloud layer (flat translucent puffs) into first light, camera alongside above the clouds (t 0.5 to 1). Extra assertion: parcel y is under 6 for t ≤ 0.45 and over 40 at t = 0.8.
- **Port (0.70 to 0.81):** plane flies over a port (t 0 to 0.25); the camera leaves the plane and drops to the quay (cameraKeys carry this; the parcel path leaves the plane on a long `arc` down to a container on the quay, so it never teleports); two gantry cranes lift containers onto a ship, the glowing one among them (t 0.3 to 0.7); ship sails toward the sunrise leaving a wake (t 0.7 to 1). Extra assertion: `parcel` y decreases monotonically for t in 0.05 to 0.3.

### Task 10: Network and Delivered

**Files:** Create `src/scenes/network.js`, `src/scenes/delivered.js`.

- **Network (0.81 to 0.90):** camera pulls up to about 180 high looking down the strip; a glowing route line draws itself along the path travelled (length as a function of `t`), six branch routes fan out to small city markers, three HTML counters from `theme.numbers` count up with the scene's `t` (modify `src/ui/captions.js`: the network caption gets a counters row whose values are `round(target * ss(0.2, 0.8, t))`; not drawn in 3D). Parcel path: lifts off the ship on an arc and rides the route line to the delivery town. Extra assertion: route line draw fraction is 0 at `t = 0.1` and 1 at `t = 0.8`.
- **Delivered (0.90 to 1):** bright morning street, a different house; van arrives (t 0 to 0.3), parcel to a rider on foot (t 0.3 to 0.5), rider walks to the door, receiver (`receive` pose) takes it (t 0.5 to 0.85), `parcel.setDelivered` runs 0 to 1 over t 0.85 to 1 and the receiver switches to `wave`. The scene exposes `delivered(t) = ss(0.85, 1, t)`. Extra assertions: `delivered(0.8) === 0`, `delivered(1) === 1`; and in `tests/journey.test.js`, after `setProgress(1)` and one `frame`, the parcel body's emissive equals `theme.colors.ok`.

---

### Task 11: Track and Get rate

**Files:**
- Create: `src/data/tracking.js`, `src/data/rates.js`, `src/ui/panel.js`, `src/ui/track.js`, `src/ui/rate.js`
- Modify: `src/theme.js` (demo data), `src/main.js`, `src/styles.css`
- Test: `tests/tracking.test.js`, `tests/rates.test.js`, `tests/panel.test.js`

**Interfaces:**
- Produces:
  - `lookupTracking(input: string): { ok: true, awb, status: 'in_transit' | 'out_for_delivery' | 'delivered', sceneId, eta: string, events: Array<{ time, place, text }> } | { ok: false, reason: 'empty' | 'unknown', suggestions: string[] }`.
  - `quoteRates({ fromPin, toPin, weightKg }): { ok: true, quotes: Array<{ service, days, price: number }> } | { ok: false, errors: { fromPin?, toPin?, weightKg? } }`.
  - `openPanel(title: string, content: HTMLElement): void`, `closePanel(): void` (one panel at a time, `role="dialog"`, `aria-modal`, focus moves in and returns on close, Esc and backdrop click close).
  - Track result panel: status chip, ETA, vertical timeline of events, button "See it on the journey" which closes the panel and calls the rail's `onJump(sceneId)`.

- [ ] **Step 1: Write failing tests.**

```js
// tracking
expect(lookupTracking('ARV1001')).toMatchObject({ ok: true, status: 'in_transit', sceneId: 'highway' });
expect(lookupTracking('  arv1002 ')).toMatchObject({ ok: true, awb: 'ARV1002', status: 'out_for_delivery', sceneId: 'delivered' });
expect(lookupTracking('ARV1003')).toMatchObject({ ok: true, status: 'delivered', sceneId: 'delivered' });
expect(lookupTracking('')).toEqual({ ok: false, reason: 'empty', suggestions: ['ARV1001', 'ARV1002', 'ARV1003'] });
expect(lookupTracking('x'.repeat(500)).reason).toBe('unknown');
expect(lookupTracking('<img src=x onerror=alert(1)>').ok).toBe(false);
lookupTracking('ARV1001').events.forEach(e => { expect(e.time && e.place && e.text).toBeTruthy(); });
// track UI: submitting '<b>zz</b>' renders a panel whose textContent includes '<b>zz</b>' and which contains no <b> element.

// rates
const q = quoteRates({ fromPin: '411001', toPin: '110001', weightKg: 2.3 });
expect(q.ok).toBe(true); expect(q.quotes.map(x => x.service)).toEqual(['Surface', 'Rail Saver', 'Express Air']);
q.quotes.forEach(x => { expect(Number.isInteger(x.price)).toBe(true); expect(x.price).toBeGreaterThan(0); });
expect(quoteRates({ fromPin: '411001', toPin: '411045', weightKg: 1 }).quotes.map(x => x.service)).toContain('Same Day');
expect(quoteRates({ fromPin: '41100', toPin: '110001', weightKg: 1 }).errors.fromPin).toBeTruthy();
expect(quoteRates({ fromPin: '411001', toPin: '11 001', weightKg: 1 }).errors.toPin).toBeTruthy();
for (const w of [0, -1, 1001, NaN, 'abc', '']) expect(quoteRates({ fromPin: '411001', toPin: '110001', weightKg: w }).errors.weightKg).toBeTruthy();
expect(quoteRates({ fromPin: '411001', toPin: '110001', weightKg: '2.5' }).ok).toBe(true);   // numeric strings accepted
// panel: openPanel then Esc removes it and restores focus to the previously focused element.
```

- [ ] **Step 2: Run tests.** Expected: FAIL.
- [ ] **Step 3: Implement.** Rates rule: chargeable weight = weight rounded up to the next 0.5 kg; zone factor 1 when the PINs share the first digit, else 1.4; price = `round((base + perKg * chargeable) * zone)`. Services from `theme.demo.rates`: Surface (base 60, perKg 18, `4 to 6 days`), Rail Saver (50, 14, `5 to 7 days`), Express Air (120, 45, `1 to 2 days`), Same Day (150, 30, `Today`, only when the first three PIN digits match). Weight limit 1000 kg. Tracking data in `theme.demo.tracking`: three shipments with 4, 6 and 8 events. Both panels carry a small "Demo data" note. All user text goes in via `textContent`.
- [ ] **Step 4: Run tests (PASS); verify in browser** on desktop and 375 px: each demo number, a wrong number, an empty submit; rate with good and bad input; "See it on the journey" lands on the right scene; panels usable with keyboard only.
- [ ] **Step 5: Commit** `feat: demo tracking and rate panels`.

---

### Task 12: Closing section

**Files:**
- Create: `src/ui/closing.js`
- Modify: `index.html`, `src/styles.css`, `src/theme.js` (services, numbers)
- Test: `tests/closing.test.js`

**Interfaces:**
- Produces: `mountClosing(root, theme, { onBookPickup, onTalkToSales })`. Renders: services grid (six cards from `theme.services`: Doorstep Courier, Surface Transport, Rail Freight, Air Cargo, Sea Freight, Warehousing), numbers strip (four from `theme.numbers`), two buttons, footer. Each button opens a panel with a short form (name, phone, message) that validates required fields and then shows "Thanks. This is a demo, nothing was sent." Card images are `public/stills/scene-N.jpg` (present after Task 13; until then a brand-colour block). In `theme.js`, mark `numbers` with a comment that the figures are placeholders.

- [ ] **Step 1: Write failing test:** six cards with titles equal to `theme.services` titles in order; four numbers; submitting the pickup form empty shows two field errors and no thanks message; submitting it filled shows the thanks text and makes no `fetch` call (`vi.spyOn(globalThis, 'fetch')` not called).
- [ ] **Step 2: Run (FAIL), implement, run (PASS).**
- [ ] **Step 3: Verify in browser:** canvas scrolls away cleanly after scene 9 with no jump; grid is 3 columns desktop, 1 column phone; top-bar links land here.
- [ ] **Step 4: Commit** `feat: closing section with services, numbers and demo forms`.

---

### Task 13: Stills fallback, tier governor, context loss

**Files:**
- Create: `src/ui/stills.js`, `public/stills/scene-1.jpg` to `scene-9.jpg`
- Modify: `src/main.js`, `src/core/journey.js`, `src/core/stage.js`, `src/styles.css`
- Test: `tests/stills.test.js`

**Interfaces:**
- Produces: `mountStills(root, theme): void` replaces the journey with nine `<section>`s, each an `<img src="/stills/scene-N.jpg" alt="<caption title>">` plus the caption text; `#journey` height becomes auto. `window.__journey.captureStills()` (dev only): for each scene sets `p` to the scene's midpoint, renders at 1600×900 and downloads `scene-N.jpg`. `stage.setTier(name)` applies pixel ratio, shadow mode and bloom live; journey swaps real shadows for `blobShadow` at `low`.

- [ ] **Step 1: Write failing test:** `mountStills` renders nine images with non-empty alt equal to each caption title and all nine caption bodies; with `pickTier` returning `'stills'` the boot path never constructs a `WebGLRenderer` (mock `three`'s `WebGLRenderer` and assert not called); Track form still opens a panel in stills mode.
- [ ] **Step 2: Run (FAIL), implement, run (PASS).** Wire `FrameGovernor` into the frame loop: `high` to `medium` to `low`, never upward, never to stills. On `webglcontextlost`: stop the loop and call `mountStills`.
- [ ] **Step 3: Capture stills** with `__journey.captureStills()` at High tier and place the nine files in `public/stills/`.
- [ ] **Step 4: Verify in browser:** (a) emulate reduced motion: stills page, captions, Track and rate work; (b) run `__journey.stage.renderer.forceContextLoss()`: stills appear, no blank canvas; (c) `__journey.setTier('low')`: no glow, blob shadows, scene still reads well at `p = 0.3` and `p = 0.45`; (d) throttle CPU 6× in dev tools: tier steps down within about 6 seconds and frame rate recovers.
- [ ] **Step 5: Commit** `feat: stills fallback, automatic quality downgrade and context-loss recovery`.

---

### Task 14: Final verification against the spec

**Files:** Modify only what the checks below prove wrong. Create `README.md` (how to run, build, swap brand, demo numbers).

- [ ] **Step 1: Full test run.** `npm test`. Expected: all PASS.
- [ ] **Step 2: Brand isolation.** `grep -rnE "ARROVA|ff5a1f|18225a" src index.html garage.html | grep -v "src/theme.js"`. Expected: no output.
- [ ] **Step 3: Theme swap.** Temporarily set `name: 'NORTHBAY'`, brand `#0aa56b`, ink `#10233f` in `theme.js`; `npm run dev`; check logo, every vehicle livery and logo panel, hub sign, plane tail, containers, rider jacket, buttons, parcel glow at `p` = 0.05, 0.3, 0.42, 0.6, 0.75, 0.95. Revert.
- [ ] **Step 4: Offline build.** `npm run build && npm run preview`; in dev tools set Network to Offline after first load and reload from the preview server; Network tab shows requests to the preview origin only, none external. Report `dist/` size excluding fonts; expected under 1.5 MB.
- [ ] **Step 5: Full scroll pass,** forward then backward, at 1280×800 and 375×812, plus a drag of the scrollbar from top to bottom in one move and three rail jumps (doorstep to port, port to city, city to delivered). Expected: parcel visible throughout, no pop, no blocked camera, no blown-out light, captions never cover the subject.
- [ ] **Step 6: Frame rate.** Measure with a 5 second `requestAnimationFrame` count at `p` = 0.16, 0.3, 0.42, 0.75 on the pitch laptop; expected 55 fps or more at High. Open the preview URL on one real Android phone on the same Wi-Fi; expected 30 fps or more and a tier of low or medium. Record the numbers in `README.md`. If no phone is available, say so in the README rather than claiming it.
- [ ] **Step 7: Console.** No errors or warnings through a full pass.
- [ ] **Step 8: Commit** `chore: final verification and readme`.
