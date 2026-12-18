# Hadi — Portfolio

Personal portfolio of **Hadi** — Web Developer & Designer.
Stack: React 18 · TypeScript · Vite 5 · Three.js · GSAP · Node.js static server.

Contact: **webhadi02@gmail.com**

---

## Local development

```bash
cd "C:\Users\Administrator\Downloads\Hadi"
npm install
npm run dev
```

- Dev URL: **http://localhost:5173**

## Production build + Node server

```bash
npm run build      # tsc -b && vite build  -> ./dist
npm start          # node server.js        -> http://localhost:3000
```

`server.js` is dependency-free Node (>= 18): serves `dist/`, gzip/brotli compression,
immutable caching on `/assets`, SPA fallback on unknown routes, security headers.
Change port with `PORT=4000 npm start`.

## Editing identity / contact

Everything lives in one file: `src/data/site.ts` — name, email, roles, social links, resume URL.
`index.html` holds SEO/OG/JSON-LD; `VITE_SITE_URL` (see `.env.example`) sets the canonical URL.

```env
VITE_SITE_URL=https://your-domain.vercel.app
```

Set it locally in `.env`, and in the host project settings for production.

---

## Deploy to Vercel

Option A — CLI:

```bash
npm i -g vercel
vercel          # preview
vercel --prod   # production
```

Option B — Git import: push the repo to GitHub → Vercel → **Add New → Project** → import.
`vercel.json` already pins:

- framework `vite`
- build `npm run build`, output `dist`
- SPA rewrite `/(.*) -> /index.html`
- long cache on `/assets`, week cache on `/models`, security headers

Option C — Node host (Render / Railway / VPS): build `npm run build`, start `npm start`,
Node >= 18, port from `PORT`.

### Netlify

`netlify.toml` is included — build `npm run build`, publish `dist`.

### Other hosts (GitHub Pages / Cloudflare Pages / Firebase)

- Build command `npm run build`, output dir `dist`.
- Use Vite `base` in `vite.config.ts` only if hosting under a subpath (e.g. `/repo-name/`).

---

## Optimization notes

- Heavy engines split into separate chunks (`react`, `three`, `gsap`); 3D character + tech-stack are lazy-loaded.
- Draco decoder and models are static files with week-long cache; hashed assets are immutable.
- Fonts preconnected; `display=swap`.
- `server.js` compresses text/html/js/css/svg/wasm with brotli or gzip based on `Accept-Encoding`.

## Notes

- `gsap-trial` (ScrollSmoother / SplitText) logs a trial notice in console and is for evaluation;
  for commercial production swap it for the licensed GSAP Club plugins
  (https://gsap.com/docs/v3/Installation/) imported from `gsap/ScrollSmoother` and `gsap/SplitText`.
- 3D character loads from `/models/character.enc` (AES-decrypted at runtime with the existing key in
  `src/components/Character/utils/character.ts`); renderer must support WebGL + WebCrypto (HTTPS or localhost).
- Add your real social URLs and put your CV at `public/resume.pdf` (pointed to by `site.resumeUrl`).
