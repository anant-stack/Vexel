# Vexel Backend (free-first)
Run: `node backend/server.js` (PORT env, default 8787). Zero dependencies.
Endpoints: GET /api/health · POST /api/motion {prompt} (optional headers X-Gemini-Key / X-OpenRouter-Key, never stored) · POST /api/projects · GET /api/projects/:id · GET /api/stock?q= (needs PEXELS_API_KEY env on host)
Free deploy: Render/Railway/Fly free tier — build: none, start: `node backend/server.js`. Frontend stays on GitHub Pages; point it to backend URL when hosted.
