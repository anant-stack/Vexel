# Vexel — Video Editor & Creator

Original, clean-room, free professional video editing + creating web app (PWA).
Runs in any modern browser: phone, Android, iPhone, laptop, PC, Mac. Installable via "Add to Home Screen".

## Features
- Multi-track timeline (V1 / TEXT / AUDIO), tap-select, drag-reorder, split, duplicate, delete, move
- Trim (duration), speed, volume, keyframe zoom start→end, pan X/Y
- Transitions: cut, fade, slide, zoom, shake, flash
- Filters/grades: Dark Red Stage, Cinematic, Vivid, Mono, Warm, Cold
- Elements library: 62 free code-generated elements (shapes, arrows, stickers, badges, frames, gradients, icons), searchable, click-to-add overlay layers
- Motion graphics: counting numbers, pill labels, big text, falling red arrow
- Word-highlight captions in safe zone (toggleable guide)
- Synthesized SFX (whoosh/impact, cash ting, notification) + dark BGM, mixed into export
- AI editing agent: local free rules, or your own Gemini / OpenRouter key (Settings, browser localStorage only)
- Fortune & Fall auto preset: fast cuts (2.5s long / 1.5s Short), dark red stage, counting numbers
- Upload video/image/audio stock (numeric filename order), demo story clips built in
- Ratios 16:9 / 9:16 / 1:1 / 4:5, export MP4 where supported else WebM

## Run
Serve this folder over HTTP(S) (PWA/service worker need it), e.g. GitHub Pages, then open on any device.

## Honest limits (browser vs native Premiere/DaVinci)
- Export is real-time capture: keep the tab open; a 60s video takes ~60s.
- No GPU effects stack, no multicam, no 3D, no professional color scopes, no plugin ecosystem.
- Caption timing is per-clip word-proportional, not forced-aligned speech recognition.
- AI agent applies an edit plan (pace/filter/number/pill/text); it does not watch footage.
- MP4 export depends on browser (Chrome/Edge best); otherwise WebM.
- Large/long projects are limited by device RAM.

Clean-room note: features were studied from public product behaviour/docs only.
No proprietary code, assets, or premium features were copied or cracked.

## Web + installable system app
- **PWA:** manifest (192/512/maskable icons), offline service worker, in-app **Install App** prompt (Android/Windows/Mac/Linux Chrome/Edge; iOS shows Share → Add to Home Screen steps).
- **Desktop:** Tauri config (`src-tauri/`, recommended) and Electron config (`electron/`, `package.json`) for Windows/Mac/Linux installers.
- **Android:** Capacitor config (`capacitor.config.ts`) for APK/AAB, plus TWA files (`android-twa/`) wrapping the hosted PWA.
- Full commands + prerequisites: see **BUILD.md**. Installers must be built on each target OS/toolchain.

## UI/UX
Redesigned with the ui-ux-pro-max skill design system: Dark Mode (OLED), Inter typography,
video red/pink on dark + timeline blue, design tokens, 44px touch targets, visible focus,
WCAG-AA-minded contrast, reduced-motion support, responsive 375px→desktop.
