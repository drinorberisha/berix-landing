# BERIX website

The static company homepage is in `studio/`. The Vite app serves motion studies and
the Supabase-backed admin routes. To preview the integrated release, use
`npm run build` followed by `npm run preview`. For a homepage-only preview use
`python -m http.server 8000 --bind 127.0.0.1 --directory studio`.

The `studio/` directory mirrors the release files from the separate website
source repository. Keep source-only film production files out of the web root.

## Local development

Use Node.js 22 and run:

```sh
npm ci
cp .env.example .env
npm run dev
```

Fill in `.env` for the admin area. The public landing page loads independently.
Vite embeds `VITE_*` values in browser code; use only a Supabase browser key,
never a server or service-role key. Keep the package lockfile committed.

```sh
npm run build
npm run preview
```

## Publishing

Pushing `main` triggers `.github/workflows/deploy.yml` and publishes `dist` to
GitHub Pages at https://berixsystems.com/. The build script also creates the SPA
fallback for direct routes such as `/motion-studies` and `/admin/login`.

Configure these repository Actions secrets before deploying:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL`

`.env` stays local and is not tracked. The workflow supplies the same values at
build time from Actions secrets.

## Motion assets

The three 16-second films and WebP posters in `public/motion-studies` are rendered
from the same Three.js scenes used by Explore 3D. See `src/landing/studies.js`
for geometry and timing, `mechanisms.js` for lighting and the camera, and
`MotionStudies.jsx` for captions, chapter seeks and playback. The GLB files,
Blender builders and original storyboards document the earlier version only.

### Rebuilding the films

Use Node 22, desktop Chrome, and FFmpeg with libx264. After npm ci, install the
optional capture tools in a separate checkout or with
`npm install --no-save --package-lock=false esbuild sharp playwright-core`.
Set CHROME_PATH if Chrome is installed outside the default Windows location.

    node design/motion-studies/render.cjs all
    node design/motion-studies/render.cjs all film

Replace `all` with `payroll`, `legal` or `edge` to rebuild one animation.
Review the contact sheets and films in the local temporary output directory
printed by the script. Copy approved MP4 and WebP pairs into
`public/motion-studies` and update the cache key on the poster and film URLs.
If camera timing changes, update chapter positions and the interactive playback
duration as well. The scenes use fictional data to illustrate each process.
