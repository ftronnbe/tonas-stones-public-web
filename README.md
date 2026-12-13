# Tona’s Stones: the website

Public site for **Tona’s Stones**, the iPhone and iPad colour puzzle by Linda Storvall and Filip Trönnberg (bundle id `com.filip.colory`): a very small start page and the privacy policy.
Plain HTML, CSS and JavaScript, published with GitHub Pages from `main`, folder `/` (root). There is no build step for the pages: what is in the repo is what is served. (The repo and the URL keep their old name, `tonas-stones-public-web`.)

Live: <https://ftronnbe.github.io/tonas-stones-public-web/>

| Page | URL |
|---|---|
| Start page | https://ftronnbe.github.io/tonas-stones-public-web/ |
| Privacy policy (the App Store Connect privacy URL) | https://ftronnbe.github.io/tonas-stones-public-web/privacy.html |

## What the start page is

One long sky, four parts, and only the store's own media: the App Store header film, the App Store preview and the App Store screenshots.

1. **The film**: the App Store header video (Tona's gondola passes, slows in the middle and waves; 8 s, loops seamlessly), the name, "a quiet game of colour" and Apple's "Download on the App Store" badge. Wide screens get the whole 21:9 frame (`assets/media/hero-wide.mp4`, 1920 px, 0.6 MB), portrait screens the middle of it (`hero-tall.mp4`, 720 x 846, 0.27 MB). Muted, `playsinline`, plays only while on screen, its first run from 0.75 s so Tona enters sooner; a button pauses it; under reduced motion it stays a still (`hero-*.webp`, shown as the film's background until the video plays).
2. **The story beside the preview**: three couplets of Tona's story (`Story.introLines` in the app, word for word, one `<span>` per line) and the 24 s App Store preview in a phone (`assets/media/preview.mp4`, 600 px, 1.4 MB with its sound; `preload="none"`, loaded and played muted when it comes into view, "Sound on" unmutes; under reduced motion it gets ordinary controls and does not play by itself).
3. **In the game**: the eight App Store screenshots, en-GB (they say "colour", like the site), in four columns (two on a phone) that drift against each other as you scroll. Tap one for the big picture (`<dialog>`). `shot-NAME-400.webp` and `shot-NAME.webp` (720 px) via `srcset`, lazy.
4. **The end**: the icon, "Go gently now, at your own pace", free with a few ads and one small purchase (no price, per Guideline 2.3.7), the badge again. Then the footer: privacy policy, contact, © 2026 Linda Storvall and Filip Trönnberg.

The **Smart App Banner** (`<meta name="apple-itunes-app" content="app-id=6842963432">`) gives Safari on iPhone and iPad its own "Open / Get" bar at the top. The badge links to <https://apps.apple.com/se/app/tonas-stones-colour-puzzle/id6842963432>.

**Parallax**: every `.par` element moves by its depth (`--d`, also `data-depth`) as it passes the middle of the screen (the hero's by the page's scroll), 0.65x on phones, nothing at all under reduced motion. Where the browser has scroll-driven animations (Safari 26+, Chrome 115+) it is pure CSS (`animation-timeline: view()` / `scroll(root)`), run by the compositor, so it never lags behind the finger; elsewhere `assets/js/site.js` does the same sums on `requestAnimationFrame`. No `backdrop-filter` over the videos (it would be recomputed every video frame). The little floating stones are CSS tiles at different depths; the ones marked `.w` only appear on screens 700 px and wider.

**Refreshing the media** (from the app repo's `fastlane/`). Every film comes twice: HEVC (`*.hevc.mp4`, `-c:v libx265 -tag:v hvc1`, crf 26 for the header, 33 for the preview: about half the size, what Safari picks) and H.264 for everything else:

```sh
F=../Colore/fastlane
ffmpeg -i $F/header/header_video_3840x1646.mp4 -an -vf "fps=30,scale=1920:-2:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 22 -movflags +faststart assets/media/hero-wide.mp4
ffmpeg -i $F/header/header_video_3840x1646.mp4 -an -vf "fps=30,crop=1400:1646:1220:0,scale=720:-2:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 22 -movflags +faststart assets/media/hero-tall.mp4
ffmpeg -i $F/app_previews/en-US/00_journey_IPHONE_67.mp4 -vf "scale=600:-2:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 27 -c:a aac -b:a 64k -movflags +faststart assets/media/preview.mp4
# posters: a PNG frame (hero at 4.0 s, preview at 1.0 s) through cwebp; screenshots: cwebp -q 80 -resize 720 0 / -q 78 -resize 400 0 from $F/screenshots/en-GB
```

If the header film changes, sample its top and bottom edge colours again: the page's `--peach` and `--lilac` are those, so the film has no seam.

## Files
- `index.html`: the start page, with its own stylesheet inline. `assets/js/site.js`: parallax, the two films, the rise-in, the big picture. Everything reads without JavaScript.
- `privacy.html`, `404.html`: the plain pages, styled by `assets/css/style.css`. The policy mirrors what the app does: **update it first when the app changes**, and keep its section ids (`#advertising`, `#purchases`, `#scores`, ...).
- `assets/media/`: the films, their posters and the screenshots. `assets/img/app-store-badge.svg`: Apple's badge, unchanged (from Apple's marketing resources). `assets/img/og-image-hello.jpg`: the share picture (1200 x 630), the game's Remove Ads world as a real render: in the app repo, `tools/store-art/preview_film.py shoot ogkey -level 36 -solved 36 -nohud -showstore -storekey -filmlogo 999 -filmfrom 8 -filmlen 0.1 -storecam 28 -0.32 0.2 0.55 1.7 0`, once with `-storehide whale -storepose cheer -filmfps 15 -filmfrom 6 -filmlen 4` (frame 41: both hands up, her head straight) and once with `-storeonly whale` (DEBUG flags: `-storepose CLIP` skips the kite and loops that clip where she stands, `-storehide` / `-storeonly` hide sculptures or show one alone, `-storekey` a green sky and no ground fade, `-storecam` the camera pulled back so everything fits), keyed into a cut-out (alpha from how much greener than red and blue a pixel is, 22 to 105, edges despilled), the world placed at 56% on the right and the whale on its own above the title over the old card's sky (#fbd2be to #e59bb4, a warm glow top right), with a soft shadow under the platform, a few small square stars and the words in Fraunces; the sky, shadow, stars and words drawn in headless Chrome at 2x, converted to Display P3 (`sips -m "/System/Library/ColorSync/Profiles/Display P3.icc"`), the game's cut-outs laid on with their own Display P3 values (the film frames are P3: read as sRGB they look washed out), the P3 profile embedded (`sips -e`). Give a new picture a new file name: Messages and the social apps cache previews by image address.
- `assets/fonts`: Fraunces 400, upright and italic, self-hosted, SIL OFL. Everything else is set in the system's sans-serif.
- No requests go to any other host: no CDN, no web fonts service, no analytics, no cookies.
- Not on any page any more, kept for now: the live 3D Tona (`assets/js/tona.js`, `main.js`, `links.js`, `assets/models/`, `tools/`), described below. `big_wave` is gone from her set: its straight, raised arm reads as a salute (the game dropped it for the same reason, `TonaClips.swift`).

## Weight

A first visit on an iPhone transfers about 0.3 MB: the portrait film 148 kB (HEVC), its poster 12 kB, the fonts 41 kB, the page with its CSS 6 kB, the script 2 kB, the badge 11 kB, the icon 25 kB. The preview (0.87 MB HEVC, 0.99 MB H.264) loads only when it comes into view, the screenshots (14 to 23 kB each on a phone) as they near the screen.

## Tona (the 3D kit, not on the start page now)

She is the game's own model (`Colory/Tona/tona.glb` and `assets/meshy/TONA_CLIPS.md` in the app repo) with 20 of the game's 47 clips: the ones her idle life here uses.

| Use | Clips |
|---|---|
| Resting | `idle` (inside `tona.glb`; the game's `idle_calm`) |
| Fidgets, every 5 to 14 seconds | `idle_shift`, `idle_sway`, `look_around`, `stretch`, `hand_rub`, `scratch_head`, `listen`, `wave` |
| Hello when the page opens | `wave` |
| A tap | `hop`, `hop_cheer`, `thumbs_up`, `heart`, `cheer`; five quick taps: `dance_joy` |
| Left alone | `sit` (40 s), `lie_down` (70 s), `sleep` (92 s, with three small z's); woken by `wake_up`, `stand_up`, `hop` |

- **Idle life** (`life()` in `main.js`): weighted fidgets, never the same twice in a row; the sleep ladder; any pointer, tap, key or scroll wakes her. It runs on the animation's own clock, so it stops while she is off screen, while the tab is hidden and while motion is paused, and it never interrupts a drag or another clip. `__tona.lives[0].log` in the console lists what she has done.
- **Dragging** turns the stone with her on it. **The head** follows the pointer as a small extra turn applied after the animation, shared by neck and head, clamped to 55 degrees of yaw and 25 of pitch, on a critically damped spring, blended out during clips marked `head`; what the clip itself does with the head is measured every frame and the follow may only add what is left of 70 degrees in total, so the head never ends up over the shoulder. On a touch screen she glances at the last tap. The offset is taken off the bones again before every animation step (three.js only rewrites a bone when its animated value changes; an offset left on a held pose would be added again every frame).
- **Grounding.** For every clip `clips.json` says how far the lowest point of the posed, skinned body is from the floor, sampled along the clip: `ground: { step, min, end, face, curve }`, in fractions of the standing height. The model is raised only while it would sink and lowered if a clip never touches the floor; time in the air (a hop) is left alone. During a cross-fade the lowest point of the skin is measured live and put where the two clips, by weight, say it should be. `face` is the clip's heading, taken out so that every clip faces the visitor.
- **Paused motion** (the switch in the corner, or the system's reduced-motion setting): nothing moves by itself. Tona holds a still pose of the idle, no hello, no idle life, no reactions; the story is simply there; the motes and the placeholder stand still.

### The catalogue: `assets/models/clips.json`

One entry per clip: `file` (null for the clip inside `tona.glb`), `duration`, `loop`, `hold` (a one-shot that stays in its last pose, like sit), `head` (the head is part of the performance: no head-follow), `low` (a floor pose: longer blends), `then` (what follows a one-shot, default idle), `fade`, `bytes`, `ground`, and `game` (the clip's name in the game where it differs).

### The model pipeline

```sh
# once, in any scratch folder: npm i three@0.170.0 esbuild @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer   (and: pip install pillow)
sh tools/build.sh /path/to/scratch . model /path/to/Colory/Tona/tona.glb     # assets/models: tona.glb, clips/*.bin, clips.json
sh tools/build.sh /path/to/scratch .          # assets/js/tona.js, when tools/site3d.src.js (or what it imports) changed
```

`tools/split_model.mjs` writes `tona.glb` (gltf-transform: the base model with the idle clip, the texture as WebP, meshopt), the kept clips as `clips/NAME.bin` and `clips.json`, and deletes the files of clips that are no longer kept. A clip file (`tools/clipcodec.mjs`) is the clip sampled 30 times a second: a quaternion per bone and frame as four 16-bit numbers, the hips' position as three, both run through the meshopt attribute coder that the page already carries for the model. The script poses the real skin with every clip to measure its ground curve and heading (`tools/tonakit.mjs`, the code the page uses for the live measurement) and checks the stored clip against the source (worst bone at the worst frame: 0.003 degrees).

**Adding a clip back.** All 47 are in the game's model. Add the clip's name to the `META` table at the top of `tools/split_model.mjs` with its flags (`once`, `hold`, `head`, `low`, `then`, `fade`; `git log -p tools/split_model.mjs` has the flags of every clip that was removed), run the first command above, use the clip in `main.js` (`FIDGETS`, `HAPPY`, or a `t.play('name')`), add it to the two tests' lists if it is a new kind of pose, and run the tests. Clips that travel (`walk`, `stroll`...) or turn on the spot (`turn_left`...) also need the walking and turning code that was removed from `tools/site3d.src.js` with them (commit `0b651a1` has it). If the idle changes, take the placeholder again: a 480 x 640 frame of the viewer with motion paused (`canvas.toDataURL()` right after `__tona.tona.hero.step(0)`).

## Tests

These tests are for the 3D kit (no longer on the start page). The first two are pasted into the console of a page that runs it, with motion playing (or run through browser automation: `fetch('tools/tests/NAME.js').then((r) => r.text()).then(eval)`); they resolve to a report and throw nothing: check `pass`.

- `tools/tests/head_stress.js` drives the head-follow through every direction, flips, NaN, a resize, a long pause and clip switches (sit, the floor poses, a hop, the dance) and checks every frame: the offset stays inside its clamp, never jumps, returns to rest, and a held pose does not drift. Last run: pass; 4126 frames, largest offset 59.0 degrees, sit drift 0.008 degrees.
- `tools/tests/clip_check.js` plays every clip in the catalogue from the idle at 30 frames a second, with the pointer target swinging from side to side, and on every frame reads the head's turn against the chest (limit 70 degrees plus the 4 of slack the limiter allows and 2 for the spring), how far the head moved since the last frame (no spin, no pop where clips meet) and the lowest point of the skin above the stone (no more than 1.2% of her height below it, no floating unless the clip is a jump). Last run: all 21 pass; worst head turn 74.3 degrees (`idle_sway` with the follow at full stretch), deepest point 0.3% of her height.
- `python3 tools/contrast.py` reads the colours from the pages' own CSS and checks every text and background pair (exit 1 on failure). Last run: the lowest is 6.9:1, ink on the darkest stop of the sky (AA needs 4.5:1).

## Accessibility

- All text is one dark ink (`#2b2140`) on the sky (lilac, mist, rose, peach); the lowest pair is 7.4:1 (ink on lilac).
- One `h1` (the name), an `h2` per part, `main` and `footer` landmarks, a skip link. The header film is decoration (`aria-hidden`); the preview and every screenshot carry a description (the screenshots repeat their own captions).
- The looping header film has a pause button (it moves for more than five seconds). Under the system's reduced-motion setting nothing moves by itself: no parallax, no rise-in, the header film stays a still, the preview waits for its controls. Nothing scroll-jacks; no sound plays until "Sound on" is pressed.
- Touch targets are at least 44 px; focus is always visible.
