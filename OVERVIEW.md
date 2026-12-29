# Vexel — Overview

**Vexel** is a free, original, professional video **editing + creating** app.
It runs as a web app in any modern browser (phone, Android, iPhone, laptop, PC, Mac)
and is installable as a system app (PWA install; desktop/Android build configs included).
Built clean-room: public feature styles were studied, no proprietary code/assets copied.

## All features
- **Timeline:** multi-track (V1 / TEXT / AUDIO), tap-select, drag-reorder, split at playhead,
  duplicate, delete, move, timeline zoom, scrubber, play/pause preview.
- **Clips:** upload video/image/audio (numeric filename order, e.g. 01, 02, 03), demo story clips,
  trim/duration, speed, volume, keyframe zoom start→end, pan X/Y.
- **Grades/filters:** Dark Red Stage, Cinematic, Vivid, Mono, Warm, Cold.
- **Transitions:** cut, fade, slide, zoom, shake, flash, glitch, light leak.
- **Captions:** word-highlight captions in the safe zone (guide toggle), paste script lines per clip.
- **Audio:** synthesized SFX (impact/whoosh, cash ting, notification) + dark BGM, mixed into export.
- **Ratios & export:** 16:9 / 9:16 / 1:1 / 4:5; export MP4 where the browser supports it, else WebM.
- **AI editing agent:** free local rules, or your own Gemini / OpenRouter key (Settings, browser-only storage).
- **Fortune & Fall preset:** fast cuts (2.5s long / 1.5s Short), dark red stage, counting numbers,
  pill labels, rotating motion templates — one tap.

## Motion Graphics Library (per clip: Selected Clip → Motion Template)
Original canvas animations, rendered in preview **and** export:
Lower Third · Kinetic Typography · Counting Number Pro · Animated Chart/Graph · Logo Reveal ·
Subscribe/Follow Button · Notification Popup · Cash/Money Pop · Falling Arrow · Rising Arrow ·
Pill Label Pop · Emoji/Sticker Pop · Glitch · Light Leak · Film Grain + Vignette.
They use the clip's Text / Pill / Number fields, so edit those to customise each template.
Open-source references checked (ideas only, no code copied): hyperframes (Apache-2.0),
openmotion (Apache-2.0), motion-canvas (MIT), video-shotcraft (Apache-2.0) — attribution in `motion.js`.


## Elements Library — free Canva-style section (62 elements)
Side panel → **Elements — free library**: searchable, category chips
(Shapes, Arrows, Stickers, Badges, Frames, Gradients, Icons), live canvas
thumbnails. Tap any element → added as an overlay layer on the selected clip
(pop animation, size + custom colour controls, removable in Layers list,
rendered in preview and export). Every element is original code-drawn canvas
art in `elements.js` — no Canva assets, completely free, works offline.

## Prompt-to-Motion-Graphics ✨
Type a prompt, tap **Generate Motion** — Vexel creates the animation for you, completely free:
- Example: `red chart crashing, $2.7B counting, BANKRUPT pill`
- Example: `subscribe button with bell notification`
- Example: `"PRICE CRASHED" kinetic words, glitch`
How it works: your prompt → a safe motion **spec (JSON)** → rendered by Vexel's canvas engine.
With no key, the free local template engine generates it. With your Gemini/OpenRouter key in
Settings, the AI agent writes the spec. Arbitrary code is never executed (no eval), so it is safe.
The generated clip is added to the timeline and previewed; edit its template/text/number anytime.

## How to use (phone, step by step)
1. Open Vexel link in Chrome/Safari. Tap **Install App** (or Share → Add to Home Screen on iPhone).
2. Pick ratio: 9:16 for Shorts/Reels, 16:9 for long videos.
3. Tap **＋ Media** and upload your clips/images in order, or tap **Demo Clips** to try instantly.
4. Tap a clip in the timeline → set duration, grade, transition, **Motion Template**, text/pill/number.
5. Or type a prompt in **Prompt to Motion** → **Generate Motion** → animation added automatically.
6. Paste script lines in Captions → **Apply to clips** for word-highlight captions.
7. Tap **Fortune & Fall Preset** for instant fast-cut style, or ask the **AI Agent** box to edit.
8. Tap **▶ Play** to preview. Tap **Export**, keep the tab open, video downloads when done.

## Honest limits
- Export is real-time: a 60s video takes ~60s; keep the tab open and screen on.
- Browser app, not native Premiere/DaVinci: no GPU effects stack, multicam, 3D, color scopes, plugins.
- Caption timing is word-proportional per clip, not speech-recognition aligned.
- AI agent/motion generator applies a spec/plan; it does not watch your footage.
- MP4 export depends on browser (Chrome/Edge best); otherwise WebM.
- PWA install needs HTTPS hosting (e.g. GitHub Pages). Desktop `.exe`/`.dmg` and Android `.apk`
  build configs are included (BUILD.md) but must be built on each target system/toolchain.
- Large/long projects are limited by device RAM. AI keys are yours; free tiers have quotas.

## Pro upgrade (v2)
Multi-layer overlays, blend modes, masks, chroma key, Lightroom-style colour +
LUTs + colour wheels, keyframes, speed ramping, audio mixer/EQ, auto captions
(script/voice/SRT), templates library (explainer/Decoding-style, collapse,
product, travel, gaming, podcast), project save/load/autosave, error recovery.
See ROADMAP.md for desktop/Android/iOS/store phases and honest limits.
