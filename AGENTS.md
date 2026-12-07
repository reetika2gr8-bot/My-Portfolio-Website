# AGENTS.md — My Little Room (Reetika's portfolio)

Context and rules for coding agents (Codex, Claude Code, etc.) working on this repository.
Read this file fully before changing anything. `README.md` (overview) and `ASSETS.md`
(artwork replacement) are the other two docs.

---

## 1. What this project is

A personal portfolio whose **homepage is an illustrated, animated bedroom/studio**. Reetika
(the owner, a designer) sits at her desk working, seen from behind. Visitors explore the
room by clicking objects. **The room is the navigation**: there is no navbar or hero section.

- Live site: https://reetika2gr8-bot.github.io/My-Portfolio-Website/
- Repo: https://github.com/reetika2gr8-bot/my-portfolio-website (branch `main`)
- Art direction references: `public/references/`
  - `reference-atmosphere.jpg`: the benchmark. Cozy, cinematic, painterly 2D animated-film bedroom, warm lamp vs cool window.
  - `reference-character.jpg`: how the character turns to face the viewer when poked.
  - `room-layout-sketch.png`: spatial layout (window + curtains left, desk centre, bed + cat right).

**All current artwork is placeholder SVG generated in code** (with painterly filters). It is
architected so painted PNG/WebP layers can replace each piece via `src/config/assets.js`
without code changes. See `ASSETS.md`.

---

## 2. Run, build, deploy

Requirements: Node.js 18+ (CI uses 20), npm.

```bash
npm install
npm run dev        # http://localhost:5173 (Vite dev server, hot reload)
npm run build      # static site into dist/
npm run preview    # serve the built dist/ locally
```

- **No runtime dependencies.** Vite is the only dev dependency. Plain ES modules, no framework,
  no TypeScript. Keep it that way unless the owner asks otherwise.
- `vite.config.js` uses `base: './'` so every path is relative (required for GitHub Pages sub-path).
  Built JS/CSS go to `dist/bundle/` (`assetsDir: 'bundle'`) so they never collide with `public/assets/`.
- **Deploy:** `.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to
  `main`. Pushing to `main` = publishing to the public site. Don't push half-finished work to `main`.
- Asset paths in config files are **relative with no leading slash** (`'assets/room/sky/rainy.webp'`),
  resolved with `assetUrl()` in `src/core/dom.js`.
- Routing is hash-based (`#/projects`, `#/projects/<id>`, `#/process`, `#/about`, `#/resume`,
  `#/contact`; `#/` = the room), so it works on any static host with deep links.
- Debug handle in the browser console: `window.__room` exposes `character`, `cat`, `pounce`,
  `drawer`, `ambience`, `audio`, `weather`, `stage`, `router`.

---

## 3. Non-negotiable design rules

The owner has been explicit about these. Follow them unless she says otherwise.

1. **Don't redesign, redraw or recompose the room** when asked for a feature. Extend it in place.
   Don't replace the character or cat.
2. **Painterly, cozy, cinematic 2D**: warm wood browns, dusty blue walls, cream paper, soft amber
   lamp light, muted green, rust accents. Hand-drawn, slightly imperfect shapes.
3. **Never:** glassmorphism, purple-blue gradients, neon, glowing UI cards, generic rounded
   floating panels, emoji as illustrations, stock imagery, flat generic vector look, generic
   portfolio-template UI, heavy blur, big dark overlays over the room.
4. UI must feel **part of the room**: paper notes, tape, tags, cassette, handwritten labels
   (font `Caveat`). Reading pages use `Fraunces` (display) + `Source Serif 4` (body).
5. **The room must look crisp and rich, never washed out.** See section 6 (lighting) before
   touching any overlay, blend mode or filter.
6. **Audio never autoplays.** Effects play only if the visitor has already turned sound on.
7. Everything needs keyboard access, visible focus, screen-reader labels, `prefers-reduced-motion`
   support and touch support (phones use a pan-mode layout; see section 5).
8. Keep content in `src/config/*` and art in `*Art.js` files so both stay easy to replace.

Colour tokens and fonts are in `src/styles/base.css` (`--ink`, `--paper`, `--cream`, `--amber`,
`--rust`, `--wood`, `--dusty-blue`, `--sage`, `--hand`, `--display`, `--serif`).

---

## 4. Repository map

```
index.html                 entry; Google Fonts (Caveat, Fraunces, Source Serif 4); boot screen
src/main.js                wires all modules together, handles hotspot actions (no art/content here)
src/config/                ALL editable content & behaviour data
  site.js                  name, welcome text, hint, default ambience
  objects.js               clickable hotspots (stage coords), speech-bubble ANCHORS, WALL_STARS
  assets.js                artwork manifest (painted files replace placeholders; src:null = placeholder)
  ambiences.js             5 ambience presets (lighting, weather, curtains, audio, character behaviour)
  dialogue.js              every speech line (character pokes, cat, coffee, objects, ambience, catPounce)
  audio.js                 music tracks + environmental sounds (src:null = procedural placeholder)
  projects.js process.js about.js resume.js contact.js   page content
  drawer.js                desk-drawer objects, game text, per-object lines, notes, fortunes
src/core/                  infrastructure
  stage.js                 fits the 1600×900 stage to the screen (cover vs pan mode), sets --s
  ticker.js                ONE shared rAF loop (30fps cap), pauses when hidden / page open / reduced motion
  assetLoader.js           resolveArt(src, fallbackSvg): painted file if present, else placeholder
  sprites.js               frame-by-frame SpriteRenderer for painted character/cat sprites
  events.js (bus), prefs.js (localStorage, try/catch), motion.js (reduced motion), dom.js (helpers)
src/room/
  Room.js                  builds depth layers (sky / mid / front), lighting, canvases, hotspot layers
  Weather.js               window canvas (rain, droplets, leaves, stars, birds) + room motes canvas
  Hotspots.js              accessible <button>s over the painting, from config/objects.js
  Dialogue.js              speech bubbles (counter-scaled, optional label + typewriter, aria-live)
  art/defs.js              palette + painterly SVG filters (paint, woodV/H, cork, fabric, blurs)
  art/background.js        wall, ceiling, floor, window frame, pinboard, poster, calendar, shelf, door
  art/furniture.js         rug, desk, drawers, CRT monitor, keyboard, lamp, sketchbook, clock body
  art/foreground.js        bed, quilt, throw, foreground shading
  art/skies.js             5 outside views (360×460) + glass reflections
  art/inline.js            animated bits: curtains, plant, coffee+steam, radio, paper plane,
                           wall-star glow, and the LIGHTING RIG
src/character/             characterArt.js (layered SVG) + CharacterController.js (state machine)
src/cat/                   catArt.js, CatController.js, CatPounce.js (easter egg),
                           ScratchOverlay.js (claw marks), pounceArt.js (leaping cat)
src/drawer/                DrawerExperience.js (component), HiddenObjectGame.js (pure logic),
                           drawerArt.js (in-room drawer copy, close-up box, objects, charm)
src/ambience/              AmbienceManager.js (applies presets), AmbienceSelector.js (window note)
src/audio/                 AudioEngine.js, synths.js (procedural music/ambience/EFFECTS),
                           MusicPlayer.js (cassette), SoundControl.js (bottom-left control)
src/sections/              renderers.js (page HTML), SectionHost.js (overlay pages), router.js
src/ui/                    Intro.js (welcome + hint, pan hint), AltNav.js (room guide + skip link),
                           Popup.js (in-room popups), icons.js
src/styles/                base, room, character (+cat), ui, pages, pounce, drawer
public/assets/             empty folder structure (.gitkeep) for future painted art/audio/images
public/references/         the three reference images
.github/workflows/deploy.yml   GitHub Pages deploy
```

---

## 5. Technical architecture

### Stage and coordinates
- Everything is drawn on a fixed **1600 × 900 stage** (`src/core/stage.js`).
- **Cover mode** (aspect ≥ 1.45): the stage fills the viewport, slightly cropped. Subtle mouse
  parallax moves the `sky` (−) and `front` (+) depth groups.
- **Pan mode** (narrower/portrait): the stage fills the viewport height and the visitor swipes
  sideways (native horizontal scrolling on `.viewport`). `stage.panTo(x)` / `stage.reveal(x)`.
- `--s` / `--stage-scale` = current scale. UI inside the stage (tags, bubbles, popups) uses
  `scale(calc(1 / var(--s)))` so text stays a readable real size.
- Hotspots, anchors and art share stage coordinates. **If you move something in the art, move its
  hotspot in `config/objects.js` too.**

### Layer order (back → front, `Room.js`)
1. `depth--sky`: outside views (one `<img>` per sky, cross-faded by ambience)
2. `depth--mid`: window weather canvas → glass → **background** img → wall-star glow →
   curtains → paper plane → **furniture** img → desk SVG (in-room drawer copy, coffee, radio) →
   desk clock (live text) → **character** SVG → mid hotspots
3. `depth--front`: **foreground** img (bed) → cat SVG → plant SVG → front hotspots
4. `layer--lighting`: the lighting rig (see section 6)
5. motes canvas, speech bubbles, popups

Static layers are SVG strings turned into blob-URL `<img>`s (rasterised once, cheap). Animated parts
are inline SVG animated with CSS (`transform-box: view-box`, px transform-origins in stage coords;
individual `translate`/`rotate`/`scale` properties are used so idle loops and state poses compose).

### Performance rules
- One shared ticker (`core/ticker.js`) for all canvases, capped at 30fps, paused when the tab is hidden,
  when a page overlay is open, or under reduced motion. Don't add more rAF loops.
- `.room.is-away` pauses all CSS animations behind pages.
- Web Animations API for one-off sequences; always track and cancel them (see CatPounce/Drawer).
- No heavy filters on large animated elements; no blur over the whole room.

---

## 6. Lighting: read before touching overlays

The room once looked washed out because the lighting layers were grouped in **one** SVG. A group
isolates blending, so every `multiply`/`screen`/`soft-light` light rendered as a flat translucent
coat (grey-blue haze, lifted blacks). The fix:

- **Each light is its own `<svg>` element** inside `div.layer--lighting`, with `mix-blend-mode` on
  that element so it blends with the room underneath. Shared gradients live in a zero-size
  `svg.lt-defs`. **Never wrap them in a common `<g>`/`<svg>` with opacity, mask or filter.**
- Lights: `lt-tint` (cool mood multiply, **masked so it fades out around the desk and window**),
  `lt-haze` (screen, keep 0–0.08, it lifts blacks), `lt-cool` (soft-light window spill),
  `lt-sun` / `lt-moon` (shafts), `lt-monitor` (small screen glow), two `lt-lamp` layers
  (soft-light warm pool + small screen core), `lt-vignette` (gentle edge falloff).
- Values per ambience are in `config/ambiences.js` → `lighting` (applied by `AmbienceManager`).
- Baked washes inside the placeholder art use `mix-blend-mode: soft-light`; paint texture
  strength is `paintFilters(…, { streak: 0.22, grain: 0.3 })` in `art/defs.js`.
- Goal: rich colour, deep blacks, warm lamp as focal point, cool window, visible floor/rug.

---

## 7. Existing interactions (all working, keep them working)

| Object (hotspot id) | Action |
|---|---|
| Monitor (`monitor`) | Projects page → case studies (`#/projects/<id>`) |
| Sketchbook (`sketchbook`) | Design process "sketchbook" with chapter tabs |
| Pinboard (`pinboard`) | About me as pinned notes, scrapbook style |
| Bookshelf / CV binder (`books`) | Resume (PDF download shows "PDF coming soon" if `public/assets/resume/resume.pdf` is missing) |
| Door (`door`) | Contact postcard (email, copy button, links) |
| Window (`window`) | Ambience selector note: 5 presets with hover preview and a weather-sound toggle |
| Radio (`radio`) | Cassette music player (play/pause/next/prev/volume/mute; reels spin) |
| Reetika (`character`) | **Poke**: turns her head back → three-quarter → front (3 separate drawings), 6 expressions, cycling lines, escalation at 6 and 10 pokes (10 opens Projects) |
| Cat (`cat`) | **"I warned you" pounce** (`CatPounce.js`): see below |
| Desk drawer (`drawer`) | **"You weren't supposed to open this..."** (`DrawerExperience.js`): see below |
| Coffee, lamp (turns off, she switches it back on), clock (time-aware line), poster, paper plane, plant ("Basil"), 3 hidden wall stars | Small easter eggs |

Other systems:
- **Character state machine** (`CharacterController.js`): `working · idle · distracted · turning ·
  reacting · returning · stretching · sleepy`, with random idle behaviours and micro-variations.
  The renderer interface is `show(state, { head, expr })` (SVG or painted sprites).
- **Cat** (`CatController.js`): `sleeping · waking · looking · stretching · returning · grumpy ·
  alert`, with ambient ear twitches and tail flicks. `cat.poke()` delegates to `cat.pounce` when attached.
- **CatPounce** state machine: `sleeping → waking (ears perk, glare, wiggle) → leaping (full-screen
  close-up, blur, rotation, room shake) → scratching (5 swipes; ScratchOverlay draws tapered claw
  marks via an animated mask) → dialogue (smug corner peek + Reetika: "Told ya! Don't poke my
  cat... she's very moody." with typewriter) → returning → sleeping`. Every timer and animation is
  tracked, and `cancel()` restores the room on navigation, resize or tab hide. The bed cat is hidden
  during the leap (no two cats).
- **Desk drawer**: the inline drawer copy (exactly over the painted drawer) slides out, the camera
  zooms slightly, and a close-up grows out of the drawer front (FLIP, non-uniform scale). Contents:
  12 objects from `config/drawer.js`. **Hidden-object game** (`HiddenObjectGame.js`, pure logic):
  the lucky charm hides under a random `canHide` object; wrong picks show **that object's own
  lines** (`DRAWER.wrong[id]`) and a tick; re-picks name the object; the win shows sparkles, a
  message, the try count and "hide it again". Easter eggs via an inspect layer: **polaroid** (flips
  to a memory), **folded "for you" note**, **paper fortune teller** (random fortune), and the
  **note to the hiring manager** (`DRAWER.hiringNote`; a small torn scrap that lifts and unfolds,
  deliberately with no recruiter mode, extra buttons or panels). Close with the tag, the drawer
  front, the backdrop or Esc (the first Esc closes the inspect layer). There's a focus trap, and
  focus returns to the hotspot.
- **Ambiences** (`config/ambiences.js`): Rainy evening (default), Sunny afternoon, Late night,
  Autumn wind, Dreamy starlight. The last choice is remembered in localStorage.
- **Audio**: Web Audio context created only on a user gesture. Separate music and ambient buses,
  master mute, pauses when the tab is hidden. Missing files fall back to procedural placeholders.
  `audio.playEffect(name)` is gated on `audio.soundOn`.
- **Accessibility**: hotspots are real buttons with labels; "room guide" text menu (top-right)
  plus a skip link list every destination; the room is `inert` behind pages and the drawer;
  `aria-live` for dialogue; reduced motion honoured everywhere.
- **Intro**: welcome line + "Some things in this room are clickable..." hint with soft rings on
  hotspots, fading after ~9 s or on first interaction.

---

## 8. How to make common changes

- Content (projects, about, resume, contact, dialogue, drawer text): edit `src/config/*.js` only.
- New clickable object: add an entry to `config/objects.js` (stage coords + `action`), handle the
  action in `handleAction` in `main.js` if it's new, and add an anchor if it speaks.
- New ambience: copy a preset in `config/ambiences.js`; add a sky in `room/art/skies.js` or a painted
  file in `config/assets.js → skies`.
- Painted artwork / sprites / audio: see `ASSETS.md` (full-stage layers are 1600×900 transparent;
  skies 360×460 at stage (80,100); pounce cat 400×380; drawer objects keep their viewBox).
- Drawer objects: edit `config/drawer.js` (`x, y, w, r` are in 1000×640 close-up units). On phones
  objects render 1.3× larger, so check overlaps on a phone-sized viewport.

---

## 9. Testing checklist (do this after every change)

There is no unit-test suite. Verify in a real browser (Playwright with Chromium works well):
1. `npm run build` with no errors; the console has no errors on load.
2. Desktop (e.g. 1440×860 and 1600×900) **and** phone (e.g. iPhone 13 emulation, pan mode).
3. All hotspots still work; pages open and close (Esc, back button); focus returns to the object.
4. Run the full cat pounce and the drawer game (win + restart), and confirm both clean up (no leftover
   `.pounce`, `.scratch-overlay`, the drawer state is `closed`).
5. Try `prefers-reduced-motion: reduce`.
6. Check the room is not washed out (deep blacks, warm lamp) in all 5 ambiences.

---

## 10. Known placeholders / open work

- All artwork is placeholder SVG; the owner may commission painted layers (priority list in `ASSETS.md`).
- Content is placeholder: projects (4 samples), About text, polaroid memories, resume entries,
  `contact.js` email (`hello@example.com`) and social links, `noscript` email in `index.html`.
- Music and weather sound are procedural placeholders (`src/config/audio.js`, `src: null`).
- No resume PDF yet (`public/assets/resume/resume.pdf`).
- GitHub Actions shows a harmless Node 20 deprecation notice for the official Pages actions.
