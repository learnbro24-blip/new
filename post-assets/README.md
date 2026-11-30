# Post assets (Shabr Orange)

Renders LinkedIn/X cards (1080x1350) with satori at Vercel build time.
- `src/specs.json`: one entry per image (file, rubric, month, title words with accent flag, 2 stats, source).
- Build: `npm install && node src/render.mjs` writes `public/<file>.png`.
- Deploy: Vercel project `shabr-post-assets` (team_EGpUBSNobJJvbl7F0CRtqkw0), production, files = package.json, src/render.mjs, src/specs.json, settings buildCommand `node src/render.mjs`, outputDirectory `public`.
- Images served at https://shabr-post-assets.vercel.app/<file>.png. A new deploy replaces the old set, so deploy only after every post using old images is sent, or keep old entries in specs.json.
