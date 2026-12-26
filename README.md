# University City — Starlight Atlas

**Four years. One city.**

An interactive digital archive of my university journey at Nanyang Technological University (2023–2027), capturing engineering projects, achievements, friendships and meaningful experiences.

### [Explore the published University City](https://weixiang1234.github.io/university-city/)

## The Seven Districts

| District | Explore |
|---|---|
| Engineering Quarter | Robotics, research and university projects |
| Innovation Avenue | NTU PEAK and collaborative innovation |
| Industry Dock | Internship, research and teaching |
| Memory Gardens | Friendships, travels and celebrations |
| Milestone Plaza | Achievements and leadership |
| Maker District | Independent AI and engineering projects |
| Campus Commons | Campus service and community involvement |

## Features

- Interactive city and landmark exploration
- Chronological experience archives
- Photo galleries and animated project demonstrations
- University journey timeline
- Animated starfield and responsive design

## Development

On `development-v2`, the homepage and all seven districts use locally bundled Three.js core and a WebGL2 renderer. The illustrated mode shares the same 19 landmarks and story archive. The published site above is the stable release.

The [district and graphics notes](docs/worlds.md) cover the scenes, hardware diagnostics, regression results and verification limits. The [Engineering Quarter notes](docs/engineering-quarter.md) document the earlier vertical slice.

Run from the repository root.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the city](http://127.0.0.1:8000/), [archive tests](http://127.0.0.1:8000/tests/archive.html), [layout checks](http://127.0.0.1:8000/tests/layout.html) or [graphics benchmark](http://127.0.0.1:8000/tests/graphics.html). Opening the HTML directly uses the illustrated map.

See the [maintenance guide](docs/maintenance.md) for content updates and development instructions.

---

Designed and maintained by **Wei Xiang Lim**.
