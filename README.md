# All Ways Courier and Logistics: 3D pitch site

A scroll-driven live 3D website. One glowing parcel travels door to door through nine scenes
(doorstep, city, sorting hub, highway, rail, air, sea, network map, delivery), each showing one service.
Below the journey: About, Services, numbers and contact forms.

This is a pitch concept. Tracking, prices, figures and the About copy are sample data. No form sends anything.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 199 automatic checks
npm run build    # static site in dist/, works offline, no external requests
npm run preview
```

## Try in the demo

- Tracking numbers: `AWC1001` (in transit), `AWC1002` (out for delivery), `AWC1003` (delivered).
- Get rate: any two 6-digit PIN codes and a weight up to 1000 kg. Same first three digits adds Same Day.
- Journey rail on the right jumps to any scene. Service cards jump to their scene.

## Change the brand

Everything about the client lives in `src/theme.js`: name, short logo text, colours, captions, About copy,
services, numbers, demo tracking and rates. Nothing else names the brand or its colours.
After changing colours or the logo, refresh the nine fallback pictures: run `npm run dev`, open the site,
and run `await __journey.captureStills()` in the browser console. They are written to `public/stills/`.

## Devices

- Quality is picked per device (high, medium, low) and steps down by itself if frames run slow.
- No WebGL, or "reduce motion" switched on: the journey is shown as nine pictures with the same text.
- `garage.html` (dev only) shows each vehicle on its own.

## Measured

- Desktop (this Mac, 1280×800, high quality): 60 fps at journey positions 0.16, 0.30, 0.42 and 0.75.
- Phone size (375×812, emulated in a desktop browser): layout and camera checked, parcel in frame for the whole journey.
- Not tested on a real phone. Do this before the pitch if a phone will be shown.
- Not tested: OS "reduce motion" switch and a slowed-down CPU by hand; both are covered by automatic checks only.
