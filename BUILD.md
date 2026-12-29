# Vexel — Web + Installable App Builds

Vexel is one codebase with four delivery routes. No route needs a paid service.

## 1. Web app + PWA install (phone, Android, iPhone, Windows, Mac, Linux) — ready now
1. Serve this folder over HTTPS (e.g. GitHub Pages) — service workers/install need HTTPS or localhost.
2. Open the link → tap **Install App** (header/banner), or browser menu → *Install Vexel / Add to Home screen*.
3. iPhone/iPad: Safari → Share → **Add to Home Screen** (iOS has no install prompt; Vexel shows these steps).
4. After first load it works **offline** (app shell cached; AI agent with Gemini/OpenRouter still needs internet + your own key).

Local test: `npx --yes serve . -l 5173` then open `http://localhost:5173`.

## 2. Desktop app — Tauri (recommended, small installer)
Prerequisites (one-time, free): Node.js LTS, Rust (rustup), and OS webview deps —
Windows: Microsoft C++ Build Tools + WebView2 (preinstalled on Win 10/11);
macOS: Xcode Command Line Tools; Linux: `webkit2gtk-4.1`, `libayatana-appindicator3-dev`, `librsvg2-dev` (see tauri.app prerequisites).
```bash
npm install
npm run tauri:dev     # run desktop app in dev
npm run tauri:build   # installer for THIS OS -> src-tauri/target/release/bundle/
```
Outputs: Windows `.exe` (NSIS) / `.msi`, macOS `.dmg` / `.app`, Linux `.AppImage` / `.deb`.
Build each OS installer **on that OS** (or CI matrix, e.g. GitHub Actions) — cross-building is not reliable.
Unsigned builds show SmartScreen/Gatekeeper warnings; code-signing certificates are paid and optional.

## 3. Desktop app — Electron (alternative, bigger but simplest)
```bash
npm install
npm run electron          # run
npm run electron:build    # electron-builder -> dist/ (NSIS+portable / dmg / AppImage+deb per package.json)
```
Same rule: build on the target OS for signed/native results.

## 4. Android app
**Option A — Capacitor (real APK/AAB):** prerequisites: Node.js, JDK 17, Android Studio + SDK.
```bash
npm install
npx cap add android
npm run cap:sync
npm run cap:android   # opens Android Studio -> Build > Generate Signed Bundle/APK
```
**Option B — TWA (wraps the hosted PWA):** host Vexel on your HTTPS domain, edit
`android-twa/twa-manifest.json` (replace the example domain), then:
```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://YOUR-DOMAIN/manifest.webmanifest
bubblewrap build
```
Publish `android-twa/assetlinks.template.json` (with your signing fingerprint filled in) at
`https://YOUR-DOMAIN/.well-known/assetlinks.json` so the app opens without a browser bar.

## Honest limits
- Actual `.exe` / `.dmg` / `.apk` files were **not** built in the Muse VM: it has no Rust/Android SDK/Xcode/Windows toolchain. The configs above are complete; run the commands on the target machine (or GitHub Actions) to produce installers.
- PWA install needs HTTPS hosting first (GitHub Pages link) — opening `index.html` as a file will not install or work offline.
- Export is real-time browser capture; keep the tab/app open. MP4 depends on browser/webview (Chrome/Edge/WebView2 best), else WebM.
