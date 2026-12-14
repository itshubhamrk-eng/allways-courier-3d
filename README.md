# All Ways Logistics & Cargo Services: website

Single-page company site (Corporate Classic template): hero with tracking / quote / pickup box,
services, coverage, about and contact.

Tracking uses three sample numbers (`AWC1001` to `AWC1003`). Forms validate but send nothing: there is no server yet.

```bash
npm install
npm run dev      # local preview
npm test         # automatic checks
npm run build    # static site in dist/
```

All company text lives in `src/theme.js`: name, colours, hero text, services, coverage, about, sample tracking.

The earlier 3D concept is kept under the git tag `v1-3d`. Template mockups are in `mockups/templates.html`.

Live site is the `gh-pages` branch (built `dist/` folder).
