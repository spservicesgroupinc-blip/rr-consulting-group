# R² Development Group: 3D and Animation Upgrade Plan

Based on commit `73a5484`. This is an upgrade of the existing site, not a rebuild.

## What is there today

A single-page React 19, Vite 8 and Tailwind 4 site with light and dark themes. Type check, build and all 5 unit tests pass.

**Worth keeping**

- Color, spacing and easing tokens in `src/index.css`.
- One shared `draft` in `src/App.tsx` holding business name, town, style, package and add-ons. The 3D scene can read this directly.
- Pricing logic in `src/utils/rrLogic.ts`, with tests.
- Reduced-motion handling, mobile dock, sheets and drawers.

**Why it does not wow yet**

- The hero is a screenshot slideshow with a slight mouse tilt. There is no real 3D.
- Every section uses the same slow fade, 1.25 to 1.4 seconds, so nothing stands out.
- The Brand Studio is the best idea on the page, but its preview is a flat card two screens down.

## Fix before launch

| # | Problem | Where | Fix |
|---|---|---|---|
| 1 | **Preview requests are lost.** The form waits half a second, saves to the visitor's own browser and says the site is being built. Nothing reaches RR. | `PreviewRequestSheet.tsx:116` | Send to a real endpoint. Show success only after it is accepted, with an error state |
| 2 | **Results and testimonials need proof.** Six businesses are shown as "actual client sites" with figures like +146% bookings, ratings and quotes. Several use 555 phone numbers. | `rrData.ts:195` onward | Keep what is real. Label the rest "Concept" and remove their figures and quotes |
| 3 | **Projected inquiries are invented.** "~53/mo (+89%)" comes from fixed multipliers. | `rrLogic.ts`, `estimateMonthlyCalls` | Remove, or replace with something supportable |
| 4 | **The internal launch plan is public.** Anyone with the address can download the sales strategy. | `public/assets/aistudio/*.md` | Remove from `public`, and make the GitHub repo private: it is public today, and the file stays in its history |
| 5 | **`npm install` fails** on a clean machine. | `package.json` | Move `esbuild` to `^0.28.0`, or remove it if unused. Commit a lockfile |
| 6 | **5.0 MB of images load on first visit.** | Logo, hero and showcase images | Resize, convert to WebP or AVIF, lazy load. Remove 13 unused photos and 2 unused screenshots |
| 7 | **No way to call.** The components have no phone link. | Header, mobile dock | Add call and text links |
| 8 | Smaller items: white on the dark-mode crimson button is about 3.7:1 and needs 4.5:1. The headline breaks before the dash. | `index.css`, `HeroSection.tsx` | Darken the button; reset the line breaks |

## The big idea: Main Street at 8 PM

The rate sheet promises that customers searching at 8 PM call you instead of a competitor. The new hero shows it.

A miniature 3D main street sits at dusk with every shop lit except one. The visitor types a business name in the hero. It appears on the dark shop's sign and the lights come on.

It is wired to controls the site already has:

| Existing control | What it does in 3D |
|---|---|
| Business name | Writes the shop sign |
| Four visual styles | Rebuilds the shopfront: luxury, warm, clinical, bold |
| Light and dark theme | Changes the street from daytime to dusk |
| Add-ons | Adds a detail to the shop, such as a booking board or ringing phone |

## Section by section

| Section | Today | Upgrade |
|---|---|---|
| Hero | Screenshot slideshow | 3D street, name field, lights-on moment. Headline and buttons stay as HTML |
| Scroll story (new) | None | Camera moves in: map pin drops, phone rises, call comes in |
| Client Work | Auto-sliding cards | Sites on 3D screens that turn to face you, with a smooth zoom into the case study. No auto-slide |
| Brand Studio | Flat card | 3D phone showing the visitor's site, restyled live. Drag to rotate |
| Packages | Four equal columns | Four storefronts growing in size. Prices always visible as text |
| Add-ons | Text list | Short demo on open, such as a missed call becoming a text |
| Request sheet | Slide to confirm | Confirmation shows their lit shop |

## Motion rules

- One major moment per screen. Other reveals drop to about 500 ms, and controls to under 200 ms.
- Scroll moves the camera but never changes scroll speed.
- With reduced motion on, show still images and the same text. The 3D code must check this itself, because the current CSS rule does not reach it.

## Technical approach

| Need | Choice |
|---|---|
| 3D | Three.js, React Three Fiber, drei |
| Scroll timeline | GSAP ScrollTrigger |
| Models | Built from simple shapes in code, so no large model files |
| Loading | 3D loads after the page is usable, in its own bundle |

New code goes in `src/three/`: `StreetScene`, `Storefront`, `ShopSign`, `PhoneModel`, `useQualityTier` and `SceneFallback`. `HeroSection.tsx` (402 lines) and `PreviewLabSection.tsx` (545 lines) get split up along the way.

**Limits**

- Main bundle stays under 130 KB compressed. It is 99.5 KB today. Target for the 3D bundle: 350 KB.
- First-visit images under 600 KB, down from 5.0 MB.
- Largest content paint under 2.5 s on a mid-range phone on 4G.
- 60 fps on desktop and at least 30 fps on a mid-range phone. Quality steps down automatically.
- Rendering stops off screen. No WebGL or data saver on: still image.
- The canvas is hidden from screen readers, with its story told in HTML.

## Build phases

| Phase | Work | Done when |
|---|---|---|
| 1. Foundation | Fixes 1 to 8, SVG logo, faster reveals | A test request arrives, clean install works, images under 600 KB |
| 2. 3D hero | Street, sign, lights-on, day and dusk, fallback | Typing a name lights the shop within the frame rate limits |
| 3. Brand Studio phone | 3D phone wired to `draft` | All four styles and every add-on update it live |
| 4. Scroll story | Pin, phone and call sequence | Works forwards and backwards on touch and mouse |
| 5. Showcase and packages | 3D screens, storefront packages, add-on demos | Every interaction works by keyboard |
| 6. Launch check | Speed, accessibility, real devices | Limits above are measured and met |

**Phase 2 is the main risk.** Phone performance decides how detailed the street can be, so test it on a real phone before phase 3.

## Needed from you

1. **Which of the six businesses are real clients,** and which figures and quotes can you back up? They are RFE Foam Equipment, Maison Velour, Hearthstone, Solstice, Forma & Folk and Cedar Creek Dental.
2. **Where should preview requests go:** email, text or both?
3. **Can 260-414-9691 be the public number?** It already appears in the RFE case study.
4. **Domain and hosting.** The site shows `preview.rrgroup.com`; confirm you own it.
