# Courier and logistics 3D pitch website: design

Date: 2026-12-14
Status: awaiting approval
Working title and placeholder brand: **ARROVA**

## 1. Intent

A pitch piece. The owner shows it to a prospective client, a courier and logistics company that moves goods by
every mode (road, rail, air, sea), to win the job of building that company's public website.

The site itself is written for the client's customers: people who send parcels or wait for one.

It has to do two things in the pitch room:

1. Make the client say "wow" in the first ten seconds.
2. Make the client believe it is a real, usable website and not only an animation.

## 2. Goals, non-goals, anti-goals

**Goals**

- A home page that tells the whole business in one continuous, scroll-driven live 3D journey: one glowing parcel
  travels from a sender's door to a receiver's door, and every vehicle and facility the company runs appears on the way.
- 3D vehicles are the stars: scooter, van, truck, freight train, cargo plane, container ship.
- Track and Get rate are reachable from the first second and work with demo data.
- Smooth on the laptop and the phone used in the pitch.
- Repaint to the real client's name, logo and colours in minutes.

**Non-goals (for the pitch)**

- Inner pages: About, Branches, Careers, Franchise, policies, FAQ. These come after the client says yes.
- Real backend. No live tracking, no real rates, no booking, no login.
- CMS, analytics, SEO work, multi-language.
- Photoreal rendering.

**Anti-goals (it fails if this happens, even if it technically works)**

- It stutters, shows a blank canvas, or takes long to appear on the pitch device.
- 3D stands between a visitor and the track box.
- It looks like a generic template or like stock 3D clip-art.
- It looks like a game or toy rather than a company you would trust with a shipment.
- Brand colours or name are baked in so deeply that swapping them means rework.

## 3. Constraints

- No brand yet. Placeholder brand ARROVA: orange `#ff5a1f`, navy `#18225a`, white. Invented for the pitch.
- Different company from OCCPL Logistics. The existing `occpl-logistics-website` is reference only for what a
  courier site needs (track, rates, pickup). No code, content or branding is reused from it.
- Static site. Must run from a laptop with no internet (pitch rooms have bad Wi-Fi) and from any static host.
- No downloaded 3D models. Everything is built in code (see section 8).
- Customers of courier companies are mostly on phones, often mid-range Android.
- English only. Browsers: current Chrome, Edge and Safari on desktop; Chrome on Android; Safari on iPhone.
  (Designer's call.)

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A** | **Live 3D in the browser (Three.js)**, stylised low-poly world, scroll moves the camera | True 3D, interactive, small download, instant re-branding. Needs tuning for weak phones. Stylised, not photoreal. |
| B | Pre-rendered photoreal frames scrubbed by scroll | Cinema look and identical on all devices, but needs a 3D artist and render time, tens of MB to download, no interaction, any colour change means a full re-render. |
| C | Flat layered illustrations with parallax | Fast and safe, but not real 3D vehicles and not extraordinary. |

**Picked: A**, by the owner. It is the only one that gives real 3D vehicles, interaction, and a fast brand swap.

Nine visual moods were sketched (night network, miniature world, showroom, black showroom, globe, blueprint, golden
highway, glass, container yard). None was picked alone. The owner approved the combined direction below after seeing a
live throwaway sample of scenes 1 to 4.

## 5. The experience: "One Parcel, Whole Journey"

One unbroken world laid out along a line. Scrolling moves time and the camera forward. The same parcel, glowing in
brand colour with a soft ring around it, is always on screen, so the eye always has something to follow. The sky runs
through one night: golden evening, dusk, night, pre-dawn, sunrise, bright morning.

Each scene is one service of the company. Each has a short caption (step label, headline, one or two sentences).

| # | Scene | What happens | Light | Service it sells |
|---|---|---|---|---|
| 1 | Doorstep | Rider arrives on scooter. Customer at the door. Parcel hops into the delivery box. | Golden evening | Doorstep pickup |
| 2 | City | Parcel handed to a van. Van's cargo body turns to glass so the parcel is seen inside. Windows and street lamps come on. | Dusk to night | City and same-day courier |
| 3 | Hub | Van docks. Camera goes through the dock door: conveyor belts, scanner arch, parcels being sorted, a forklift. Parcel rides the belt to a truck bay. | Night, lit interior | Sorting, warehousing |
| 4 | Highway | Truck convoy on an open highway, headlights and tail-lights, distance markers passing. | Deep night | Surface and full-truck transport |
| 5 | Rail | Road runs beside a rail line. Freight train with containers crosses a bridge over a river; parcel's container is on it. | Pre-dawn blue | Rail freight |
| 6 | Airport | Container loaded into a cargo plane. Take-off; camera follows above the clouds into the first light. | First light | Air cargo, express |
| 7 | Port | Plane descends past a port. Cranes lift containers onto a ship that sails out. | Sunrise | Sea freight, international |
| 8 | Network | Camera pulls up high. The whole route just travelled glows on the land below with other routes branching off; live counters. | Morning, from above | Coverage and scale |
| 9 | Delivered | A van, then a rider, bring the parcel to a different door. Receiver opens it. Parcel ring turns green. | Bright morning | Last-mile delivery, proof of delivery |

Joins between scenes (designer's call): the parcel never teleports. Between 6 and 7 the plane flies over the port and
the camera leaves the plane to drop down to the cranes; the parcel's glow is then on a container being lifted. Between
8 and 9 the camera dives from the network view down to a street where the delivery van is already driving. How each
join is staged in detail is the builder's choice, as long as the glowing parcel stays in view.

After scene 9 the 3D canvas scrolls away and a normal closing section follows (section 7).

**Designer's call, flagged:** one parcel riding road, rail, air and sea in a single trip is not a literal route. It is
a showcase. Captions frame it as "however your shipment needs to travel". If the client objects, the fallback is that
at the hub the parcel splits into colour-coded sister parcels, one per mode. Same scenes, different caption wording.

### Camera rules (learned from the sample)

- Camera position is "parcel position plus an offset"; the offset changes per scene. This worked well and stays.
- The subject sits right of centre on desktop, because captions sit bottom-left. On portrait phones the subject is
  centred and captions sit at the bottom.
- Nothing tall (trees, buildings) on the camera's side of the road. In the sample this blocked the shot.
- Gentle idle drift on the camera so the scene is alive when the visitor stops scrolling.
- Scroll is smoothed, never hijacked: native scrolling, the 3D follows with easing.

### Lighting rules (learned from the sample)

- Night is what makes simple shapes look expensive: glow, headlights, lit windows, light pools under lamps.
- Light strengths and glow must be tuned per scene. The first sample night was blown out to white. Every scene needs a
  visual check at its darkest point.
- Window light, lamps, signs and vehicle lights fade in with the sky; nothing switches on abruptly.

## 6. Always-on interface

- **Top bar:** logo, four text links (Services, Rates, Network, Business; they scroll to the closing section in the
  pitch), and the **track box**.
- **Track box:** accepts any of a few demo numbers shown as a hint (for example `ARV1001`, `ARV1002`, `ARV1003`),
  each returning a different state: in transit, out for delivery, delivered. The result opens as a panel over the
  scene: status, a timeline of scans with place and time, expected delivery, and a small button "see it on the
  journey" that scrolls the 3D to the matching scene. Any other number shows a friendly "demo: try one of these".
- **Get rate:** a button beside Track opens a panel: from PIN, to PIN, weight, service type. Returns demo prices for
  three or four services. Clearly a working form, with made-up numbers.
- **Journey rail:** nine dots on the right edge with scene names; current one lit; click jumps to that scene. Hidden
  on phones, replaced by a thin progress bar.
- **Captions:** bottom-left, fade and rise per scene.
- **Scroll hint** on first screen only.

## 7. Closing section (ordinary HTML below the journey)

- Services grid: six cards, one per mode or service, each with a small still of its vehicle.
- Numbers strip: PIN codes served, countries, on-time rate, shipments a day. Placeholder figures, marked as such in
  the content file.
- Two calls to action: Book a pickup, Talk to sales. Both open a simple demo form that confirms without sending.
- Footer with placeholder links.

## 8. Look and build of the 3D

- **Style:** clean, stylised, slightly rounded low-poly. A deliberate "designed miniature" look, not toy blocks. The
  sample's vehicles were plain boxes and read as toy-like; the real ones need rounded bodies, wheel arches, mirrors,
  grilles, glass with reflection, brand livery and a logo panel.
- **All geometry made in code** from primitives, extrusions and rounded boxes. No model downloads, so there are no
  licence questions and every colour is a variable.
- **People:** simple stylised figures with a few poses (riding, handing over, receiving, waving). Small movements only.
- **Brand on everything:** vehicle livery, hub sign, plane tail, container sides, ship hull, rider jacket.
- **Parcel:** brand-colour glow, white tape band, pulsing ring; turns green at delivery.
- **Type:** Outfit, self-hosted in the project so it works offline.
- **Effects:** soft shadows, fog matched to sky, glow (bloom) on bright lights. Effects scale down by quality tier.

## 9. How it gets made (owner left these to the designer; all are designer's calls)

- **Three.js**, plain modules, bundled with **Vite** to a static folder. No framework. Reason: the page is one canvas
  plus a little HTML; a framework adds weight and nothing else.
- **Structure:** one file per scene (builds its objects, exposes "update at progress p"), one timeline that maps
  scroll to scene and progress, one camera rig, one lighting/sky controller, a small vehicle library, a theme file.
- **Theme file:** brand name, colours, logo text or image, caption copy, demo tracking data and demo rates all live in
  one place. Swapping the brand means editing this file only.
- **Only nearby scenes exist at once:** objects for scenes far from the camera are hidden or not yet built, so nine
  scenes cost about the same as two.
- **Quality tiers**, picked automatically at load and adjusted if frame rate drops:
  - High: shadows, glow, full detail, pixel ratio up to 2.
  - Medium: smaller shadows, lighter glow, pixel ratio 1.5.
  - Low: no glow, no real-time shadows (soft blob shadows), fewer background objects, pixel ratio 1.
- **No-3D fallback:** if WebGL is missing or the visitor asks for reduced motion, show the same nine captions with a
  pre-captured still image per scene. Track and rate still work.
- **Content is real HTML:** captions, track, rate and the closing section are normal page elements, readable by
  keyboard and screen reader. The canvas is decoration on top of that.
- **The sample (`courier-3d-spike/`) is throwaway.** The real build starts clean in `courier-3d-website/` and reuses
  ideas, not files.

## 10. Performance targets

- First scene visible within about 2 seconds on a laptop on local files; a loading state in brand style until then.
- 60 fps on a recent laptop, 30 fps or better on a mid-range Android phone at the Low tier.
- Total download under about 1.5 MB before fonts (the sample's whole scene code was small; the library is the bulk).
- No external network requests at all.

## 11. How we know it is done

- All nine scenes play forward and backward by scroll with no pop, clipping, camera blocked by objects, or blown-out
  light. Each scene checked at start, middle and end, on desktop and phone layout.
- Parcel is visible in every scene.
- Track works for each demo number and for a wrong number; rate panel returns prices; both usable on phone.
- Journey rail jumps land on the right scene.
- Theme swap test: change name and two colours in the theme file, rebuild, every vehicle, sign and button follows.
- Works with the network off.
- Reduced-motion and no-WebGL fallbacks show all content.
- Frame rate measured on the laptop used for the pitch and on one real Android phone. The sample ran at 61 fps on the
  owner's Mac; it has not been tried on a real phone.

## 12. Left to the builder

- Exact vehicle proportions and detail level, within the style in section 8.
- Caption wording (the sample's captions show the tone: short, warm, confident).
- Exact colours of sky stops, buildings, ground.
- Scroll length per scene.
- Demo tracking timelines and demo rate figures.
- Order of building scenes. Suggested: vehicles library first, then scenes 1 to 3 to full quality as the bar for the
  rest, then 4 to 9, then panels and closing section, then tiers and fallbacks.

## 13. Not decided yet (does not block the build)

- Where the pitch is shown from: owner's laptop locally, or a private link. The static build supports both.
- Real client brand. Arrives after the pitch; handled by the theme file.
- Pitch date. If time is short, scenes 5 (rail) and 7 (port) are the ones to simplify first; 1 to 4, 6 and 9 carry
  the story.
