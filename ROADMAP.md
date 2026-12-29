# Vexel Roadmap — serious long-term project

Vexel is an original, clean-room video editor + creator. Feature ideas are studied
from **public** documentation and behaviour of CapCut, Premiere Pro, DaVinci
Resolve, After Effects, Lightroom and Descript, and from premium YouTube explainer
editing style (layered motion graphics, kinetic text, transitions, overlays).
No proprietary code, assets, presets or branding are copied.

**Honest limit up front:** a browser/PWA editor cannot literally equal native
Premiere Pro / DaVinci Resolve (GPU effects stack, multicam, 3D, colour scopes,
plugin SDKs, hardware encode). Vexel's path to that class is native builds
(Tauri desktop, Capacitor Android/iOS) plus a native render core over time.
Size is not the goal — a large download is acceptable if it earns it, but every
platform build must run smoothly on ordinary laptops and phones.

## Phase 0 — Web / PWA (now, live-able free)
- [x] Multi-track timeline (V1/TEXT/AUDIO), split/trim/reorder/duplicate
- [x] Motion graphics library + prompt-to-motion (free local engine, optional
      user's own Gemini/OpenRouter key — keys never leave the device except to
      the chosen AI provider)
- [x] Multi-layer overlays (text/shape, blend, animation), blend modes, masks
- [x] Chroma key, colour controls, LUT presets, colour wheels, vignette
- [x] Keyframes (opacity/zoom/pan/rotation/blur, smoothstep easing)
- [x] Speed ramping, audio mixer (master + bass/treble EQ + clip fades)
- [x] Auto captions (script auto-timing, voice recognition where supported,
      SRT import/export), safe-zone word-highlight captions
- [x] Templates library (explainer, collapse-story, product ad, travel,
      gaming, podcast), project save/load/export/import + autosave
- [x] AI editing agent, Fortune & Fall preset, SFX/BGM synthesis
- [x] Installable PWA (offline after first load), error toasts, unit tests
- [ ] GitHub Pages live link enabled (repo Settings → Pages → main / root)
- [ ] PNG icons uploaded to repo (connector pushes text files only)

## Phase 1 — Desktop installers (Windows / Mac / Linux)
- Tauri wrapper already scaffolded (`src-tauri/`) — build on each OS or via
  GitHub Actions matrix: Windows NSIS/MSI, macOS DMG, Linux AppImage/DEB
- Electron fallback scaffolded (`electron/`)
- Native file access, drag-drop folders, hardware-accelerated export
  (FFmpeg sidecar), project folders with media relinking
- Code signing (paid certs) to remove SmartScreen/Gatekeeper warnings —
  optional at launch, required for a polished public release
- Auto-update channel

## Phase 2 — Android / Play Store
- Capacitor wrapper scaffolded (`capacitor.config.ts`), TWA alternative in
  `android-twa/`
- Build signed AAB in Android Studio; Play Console developer account required
  (one-time fee, guardian/age rules apply for a minor developer)
- Store listing: icon, screenshots, privacy policy (keys stay on device),
  data-safety form, target-API compliance
- On-device render optimisation, gallery/share-sheet integration

## Phase 3 — iOS / App Store
- Capacitor iOS build — requires a Mac with Xcode and an Apple Developer
  account (annual fee)
- TestFlight beta → App Store review (privacy labels, no hidden AI costs)

## Phase 4 — Pro depth (the long game)
- True multi-track compositing (stacked video tracks, track mattes)
- Real stabilization (gyro/optical-flow) in native core — current toggle is
  experimental crop-stabilize only, labelled as such
- Speech-to-text captions on-device, silence removal, multicam sync
- Colour scopes (waveform/vectorscope), curves, HSL qualifiers
- Plugin/preset marketplace, cloud projects (optional, user-key friendly)
- Faster-than-real-time export via WebCodecs / native FFmpeg

## Principles
- Free to launch; user's own AI keys; no server storing user media or keys
- Runs locally on the user's system; project files are portable JSON
- Every feature labelled honestly (experimental = experimental)
- Step by step: frontend perfect → backend → native builds → stores
