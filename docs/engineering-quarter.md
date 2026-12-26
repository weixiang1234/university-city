# Engineering Quarter · Starlight Atlas

Development review, 27 December 2026. The starting commit was `1359bb312b217c6e0607b86f2c84fb221d899431`. The scope is the shared city overview and one complete district journey. The six other district interiors keep their SVG maps. The stable release remains separate.

## Try the slice

From the repository root, serve the files over HTTP with `python3 -m http.server 8000 --bind 127.0.0.1`. Open [University City](http://127.0.0.1:8000/) in a browser. Opening index.html directly uses the illustrated map. No bundler, package install, server-side application or credentials are required.

1. Choose Engineering on the city, or use the directory. The river walk gives way to a separate campus around an orbital instrument and a maritime basin.
2. Select the robot arm, the 02 marker or Robotics Arena. Open the competition story and its original media. Escape returns focus to the opening control.
3. Reset, then enter the Electronics Workshop. Check the six stories from earliest to latest. A direct [G1 bookmark](http://127.0.0.1:8000/district.html?district=engineering#g1-tower) opens the corresponding archive. Return to the city from the breadcrumb, navigation or location list.
4. On a WebGL2 device, drag to orbit, Shift-drag or right-drag to pan, and use the wheel with the scene focused. Touch supports one-finger orbit, two-finger pan and pinch. The keyboard equivalents are arrows, Shift with arrows, plus, minus and Home. Escape releases canvas focus. All content is also accessible through ordinary links, buttons and filters.
5. Compare the flat map with 3D. Session storage holds only the view and motion choices. No analytics, remote font requests, embedded third-party players or new external runtime services were added. Existing project links remain outbound links.

## What shaped the city

Lantern Walk provides the river, terraces, bridges, gardens and covered promenade. A shuttle route, tower structure and articulated robot bring the engineering work into the landscape. Brass instruments, fine metalwork and an armillary crown connect the city to its night sky. The ADM roof and Hive clusters are symbolic studies, with reference to NTU's [planted roof](https://www.ntu.edu.sg/news/detail/art-blooms-on-iconic-sloping-grass-roof-at-ntu-singapore) and [Hive](https://www.ntu.edu.sg/hey/search-stories/detail/3-things-you-didn-t-know-about-the-hive). District positions and the laboratory buildings are imagined.

| Landmark | Spatial cue | Archive action |
| --- | --- | --- |
| G1 Research Tower | Split buttresses and orbiting crown | Unitree G1 research and two images |
| Robotics Arena | Open stadium and an articulated arm | Embodied AI Challenge |
| Embedded Sensing Lab | Capsule shell and exposed sensor layers | Sensing research |
| RobotX Maritime Lab | Test basin, solar canopy and catamaran | Maritime robotics |
| Electronics Workshop | Sawtooth roof and copper detailing | Six chronological stories |

## Implementation and ownership

- `index.html` keeps “Four years. One city.”, seven native district links, the original journey and contact links. `district.html` and `js/main.js` share selection, hash handling, archive filters and dialogs with the SVG districts. `js/content.js`, `js/city-explorer.js`, the previous SVG asset and all 64 original media files match the base by byte comparison.
- `js/home.js` mounts a poster, clickable vector footprints and native controls. Only after a successful WebGL2 context request does it import the engine and one scene. A failed context, initialization error, sustained slow frames or context loss leaves the illustrated route. Data saving and file URLs start in the illustrated view. Close-up posters load on selection. An available 3D control retries when appropriate.
- `js/atlas/overview.js` and `engineering.js` generate deterministic meshes in the same order as the seven district anchors and five landmark buttons respectively. Maintain that order when editing. Keep animated groups rigid and independent. Their children are packed once. Mark each animated parent with `userData.moving`. Update both the fallback footprint and marker if a building moves.
- `model.js` uses local Three.js core r180 for meshes, projection, transforms and ray intersections. It packs stationary scenery into one indexed draw and keeps one draw per moving group. Per-triangle ownership lets foreground scenery occlude picks. `renderer.js` and `lighting.js` use WebGL2 directly. A single static depth pass supplies key-light shadows. The shader shades glass, water, metal, wood, stone, planting and luminous surfaces. Moving parts receive shadows but do not cast dynamic shadows.
- `experience.js` drives the 790 ms eased camera and adaptive pixel budget. `gestures.js` handles pointer capture, touch and keyboard input. Compact limits are about 480,000 pixels and a 1024² shadow texture. The larger limits are 1.3 million pixels and 1536². Idle animation is throttled. Invisible maps and hidden tabs suspend scene draws. Sustained slow frames reduce the pixel budget to 55% before the map falls back. The scene, sky and camera respect reduced motion. The two existing animated GIFs retain their original playback behavior.
- `js/atlas/THREE-LICENSE` covers the local Three.js core. Newsreader and DM Sans are served from `assets/atlas/` with their OFL files. The site runs as static files under a relative project path. No React runtime or network-loaded models are required.
- Poster recipe for a geometry revision — use the exported scene factory with `build`, `cameraFor(framing(world.view, site))` and `renderer(gl, world, 2048).draw(camera, seconds)`. Render 2480 × 1600 RGBA with a transparent background. Omit the site and use 0 seconds for overviews. For the five detail posters use each Engineering site in array order at 1.2 seconds. Resize the overview to 1550 × 1000 and details to 1240 × 800, retaining alpha. Compare the interactive and static control positions after exporting.

## Evidence from the development copy

| Check | Result and interpretation |
| --- | --- |
| [Archive regression](../tests/archive.html) | **11/11 groups** in 81.399 seconds on the last Chrome run. Includes 52 stories, 64 decoded assets, 7 multi-image galleries, 19 filters, 19 bookmarks, the five illustrated close-ups, 34 journey links, 14 expandable activities, 2 contact destinations, 3 project link values, legacy redirect and unknown route. Elapsed test time includes scripted actions and concurrent tabs. External sites were not contacted by this test. |
| [Layout regression](../tests/layout.html) | **56/56** combinations across eight routes and widths 320, 360, 390, 768, 920, 1024 and 1366 CSS pixels. The initial 52/56 exposed overflowing hidden label text and two close pins. The revised labels and positions passed. The check covers document overflow and initial atlas pin collisions. |
| Visual review | Chrome desktop at 1348 × 926 and embedded 390 and 320 px views. Checked the illustrated city, Engineering map, close-ups and story path. Reframed the tower to preserve the crown, softened bright roof highlights and separated narrow-screen markers. These were manual comparisons. |
| [Graphics checks](../tests/graphics.html) | Chrome 156 on Linux passed 42 city and 30 district ray tests, including mid-transition, plus motion and reset checks on 11 moving groups. Example scene construction times across three runs were 160.3, 201.4 and 237.0 ms for the city and 46.4, 85.8 and 100.9 ms for Engineering. These are main-thread model builds in a shared test environment. Both browser WebGL tests reported **SKIP** because no context was available. |
| Gesture unit tests | **8/8** with Node 24.24.0 and mock events. Run `node --test tests/gestures.mjs`. The tests exercise taps, dragging, pan, zoom, capture cleanup and keyboard inputs. |
| Independent graphics verification | Replayed the renderer’s captured commands with Mesa 25.0.7, EGL 1.5, GLES 3.2 llvmpipe in a separate offline test environment. Shader compile/link, depth framebuffer and GL checks passed for both worlds and all five focused views. A scripted Engineering sequence completed 300 frames and 2,701 draws at 2480 × 1600. The delivered 12.5-second motion study is encoded at 24 fps. This says nothing about live frame rate. No software 3D rasterizer ships with the site. |
| Size and draw budget | Overview 72,145 triangles and 4 steady draws. Engineering 53,656 triangles and 9 steady draws. Each adds one shadow draw at startup. Additional dynamic scene modules total 429,911 and 423,000 bytes respectively, or 119,931 and 117,579 bytes when gzipped individually at level 9. Overview and district map WebPs are 221,966 and 204,986 bytes. Fonts total 71,772 bytes. Compression figures are local estimates. |

## Before extending the other six districts

Run the graphics page and a manual visit on a hardware-accelerated desktop, Android Chrome and iOS Safari. Report setup time, actual drawing-buffer dimensions, median and p95 frame interval, gesture response and visible artifacts. Keep the page foregrounded and record thermal and power conditions. The diagnostic measures callback intervals, not GPU execution time. Investigate the synchronous geometry build on mobile, particularly the city overview. Test scroll escape, repeated mode changes, context loss, reduced motion, keyboard-only navigation, VoiceOver and TalkBack. No physical phone, GPU browser session, assistive-technology audit or deployment was available in this review. Keep expansion and production release pending those checks.
