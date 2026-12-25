# University City — Starlight Atlas

An interactive archive of my university journey at NTU (2023–2027): engineering projects, innovation experiences, industry exposure, personal memories and milestones.

The site uses HTML, CSS, JavaScript, an inline SVG city and a procedural Canvas starfield. No framework, package installation, API key or build step is required.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. Stop with Ctrl+C.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Layout, city SVG, district directory and timeline |
| `css/styles.css` | Colours, typography and responsive layout |
| `js/content.js` | District summaries and individual story entries |
| `js/main.js` | Interactive navigation and story rendering |
| `js/starfield.js` | Procedural animated background |
| `assets/photos/` | Approved photographs and other story media |
| `.nojekyll` | Publish the static files directly via GitHub Pages |
| `docs/maintenance.md` | Editing, review and update instructions |

## Publish on GitHub Pages

Create a separate repository named `university-city`, push these files to the `main` branch, and choose **Settings → Pages → Deploy from a branch → main → /(root) → Save**. The default address is `https://<your-username>.github.io/university-city/`. The Pages settings show the actual address after deployment.

The website and public repository may be visible to anyone. Review story content and photos before publishing; do not include confidential university, employer or competition material, personal information about others without consent, credentials or private files.

## Status

Initial repository version based on the approved V4 visual concept. The city is an interactive vector illustration, not a real-time 3D environment. The initial story summaries are drafts for review. No personal photographs have been included.
