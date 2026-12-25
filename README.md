# University City — Starlight Atlas

An interactive archive of my university journey at NTU (2023–2027): engineering projects, innovation experiences, industry exposure, personal memories, milestones, independent projects and campus service.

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
| `district.html` | Shared template for all seven districts |
| `js/city-explorer.js` | Landmark coordinates and camera zoom |
| `assets/city-map.svg` | Shared city artwork for district maps |
| `js/home.js` | Homepage map navigation |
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

V1.9 includes seven districts, 19 interactive landmarks, 52 story entries and 64 images (including two animated GIF demonstrations). The city remains an interactive vector illustration, not a real-time 3D environment. Dates, public descriptions and image permissions should be reviewed before publication.
