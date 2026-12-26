# University City · District worlds

Development review · 27 December 2026 · `development-v2`

The approved homepage at `4ba6547` is the visual reference. This revision keeps its layout, island, geometry, navigation, starfield and hero copy. The rendering and district work lives on the development branch. The published link in the README still points to the stable site.

## Explore

Start a clean checkout from a parent directory. If you already have a copy, check the branch and working tree before updating.

```bash
git clone --single-branch --branch development-v2 https://github.com/weixiang1234/university-city.git
cd university-city
git rev-parse HEAD
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [University City](http://127.0.0.1:8000/). Choose a building or follow a district link. The numbered markers and location list open the same landmark. Read the first story, use the full archive, or share the updated address. Opening a direct landmark bookmark intentionally scrolls to the corresponding collection. Use Reset view to see all landmarks.

| District | What to look for | Landmarks |
| --- | --- | ---: |
| [Engineering Quarter](http://127.0.0.1:8000/district.html?district=engineering) | Research tower, robot arena, maritime basin and shuttle loop | 5 |
| [Innovation Avenue](http://127.0.0.1:8000/district.html?district=innovation) | Signal beacon above the rolling green roof, canal crossing and petal-shaped collaboration centre | 2 |
| [Industry Dock](http://127.0.0.1:8000/district.html?district=industry) | Moving freighter, loading crane, sawtooth factory and terraced antenna lab | 2 |
| [Memory Gardens](http://127.0.0.1:8000/district.html?district=memories) | Lantern boat, arched bridge, pavilion and friends beneath the flowering tree | 2 |
| [Milestone Plaza](http://127.0.0.1:8000/district.html?district=milestones) | Brass monument, pleated forum canopy and graduation arches | 3 |
| [Maker District](http://127.0.0.1:8000/district.html?district=projects) | Timber gables, illuminated network and rover track | 2 |
| [Campus Commons](http://127.0.0.1:8000/district.html?district=campus) | Planted learning towers, sports court and outdoor stage | 3 |

In 3D, drag or press arrow keys to orbit. Hold Shift to pan. Touch supports two-finger pan and pinch. Use plus and minus or the focused wheel to zoom. Home resets and Escape releases the scene. The motion control pauses stars and scene movement. Reduced motion skips camera flights. The illustrated view is available with the flat map button, when WebGL2 fails, when data saving is signalled or when opening files directly. It uses pre-rendered WebPs with SVG outlines, conventional controls and a separate close-up for each landmark.

The story reader follows the selected collection. Previous, Next and the horizontal arrow keys move within it. Enlarge gives certificates a scrollable detail view. Fit image returns to gallery navigation. Play demo loads the original GIF on request. Stopping returns to its first frame. The two stills total 78,600 bytes. The two original GIFs total 5,795,032 bytes. External links remain available and the original files are unchanged.

## Renderer decision

Keep Three.js r180 core for hierarchy, transforms, orthographic cameras and picking. Keep the existing small WebGL2 draw path for this fixed collection of rigid miniature models. It uses a static shadow atlas, one stylised material shader, optional planar reflections, shared instance streams and a small number of independent moving groups. Each scene uses local source geometry. There is no new framework, runtime CDN, telemetry or service.

The [standard Three.js renderer](https://threejs.org/docs/pages/WebGLRenderer.html) offers a broader material stack, render-target management and tooling. This would be valuable with imported glTF assets, skinning, PBR environment lighting or multiple light types. The [r180 distribution](https://github.com/mrdoob/three.js/tree/r180/build) lists 381,124 bytes for the minified core used here and another 338,908 bytes for the standard minified module before transport compression. These are distribution sizes. An application bundle could differ. Keeping the custom code also means maintaining shader compatibility, resource cleanup and state handling ourselves. There was no side-by-side hardware speed trial. Revisit this choice if the lighting or animation requirements grow.

- `js/home.js` mounts only the selected, known scene after a WebGL2 context succeeds. A small quality module is loaded first. Preferences are session-scoped. The 3D code and seven other scene modules are unnecessary for fallback navigation.
- `js/atlas/workshop.js` provides shared construction, planting and motion helpers. District modules place landmarks in the order of `js/city-explorer.js`. Match that order in the fallback outlines in `js/main.js`. Preserve landmark IDs for existing bookmarks.
- `model.js` groups the most frequent static shapes into up to four instance streams with at least 64 copies each. Mesh and instance ownership are retained for depth-aware ray picking. Animated groups update rigid transforms. New geometry must use the same positions in the shadow, colour and picking paths.
- `lighting.js` shades metal, glass, water, timber, stone, foliage and luminous details. Shadows are baked into a GPU depth texture when the scene or quality tier is prepared. Animated objects receive those shadows and do not cast moving shadows. High reflects across the highest water plane in a separate 620 × 400 pass when water exists. Other tiers retain animated ripples and highlights. There is no reflection pass in Maker District.
- `experience.js` stops drawing when hidden or offscreen, eases between camera poses over 790 ms, and disposes GPU objects and event handlers on mode switches. A lost context returns to the illustrated view. Use View in 3D to try again. The live site never runs the offline test renderer.

| Tier | Pixel budget | Maximum DPR | Shadow depth map | Shadow samples | Minimum idle interval |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low | 360,000 | 1.25 | 768² | 1 | 80 ms |
| Medium | 980,000 | 1.7 | 1,536² | 4 | 50 ms |
| High | 1,900,000 | 2 | 2,048² | 9 | 38 ms |

Auto starts at Low for a reported memory hint of 2 GB or less or at most two logical processors. It starts at Medium for coarse pointers, stages narrower than 550 CSS pixels or at most four processors. Otherwise it starts at High. Compact stages have a further 780,000 pixel ceiling. The hints are approximate and do not identify a GPU. The frame governor uses consecutive windows of 20 eligible intervals. Two slow windows above a 45 ms mean reduce Auto by one tier, then resolution. Manual settings hold the selected features while still permitting resolution adaptation and a safety fallback. Fast windows restore resolution. Auto does not repeatedly rebuild higher tiers. Reselect Auto to reset the starting budget.

## Reproduce on Ubuntu and the RTX 5060 Laptop GPU

1. Record the commit, browser version, display refresh rate, window size, display scaling, desktop session, driver, power mode and whether the laptop is on AC. Close other heavy workloads. Run the site with the loopback command above. Use a fresh tab with a fixed window size and leave it visible.
2. In Chromium inspect `chrome://gpu` for WebGL2 acceleration and the active GL renderer. In Firefox inspect the Graphics section of `about:support`, including WebGL 2 Driver Renderer. Record whether the active renderer names NVIDIA, an integrated GPU or a software backend. Hybrid graphics can select the integrated device despite an installed RTX card.
3. In another terminal run the commands below. Compare idle and active readings and look for the relevant browser GPU process. NVIDIA activity alone is insufficient to identify the renderer. Do not disable the browser sandbox or bypass graphics safety checks.

```bash
nvidia-smi
nvidia-smi --query-gpu=name,driver_version,utilization.gpu,memory.used,temperature.gpu --format=csv -l 1
```

4. Open [graphics checks](http://127.0.0.1:8000/tests/graphics.html). The first pass checks all eight worlds. Download JSON. The optional renderer check is confined to this diagnostics page and returns a classification. A missing extension or absence of known software strings leaves acceleration unverified. Treat SwiftShader, llvmpipe and similar results as software measurements. A skipped WebGL2 run yields no FPS, GPU initialization or stability result.
5. Run Repeat for Low, Medium and High in the same conditions. Save each JSON. Compare medians across the three passes per scene. Inspect p50, p95, p99, maximum frame interval, intervals over 50 ms, resolution and MSAA. At 60 Hz the frame interval budget is 16.7 ms. At 30 Hz it is 33.3 ms. Use the interval distribution, since averages can hide a hitch.
6. Run Stress for all scenes. It visits all 26 destinations twice per pass over three passes, about 246 seconds of camera motion before setup. Check context losses, failed pixel checks, disposal and memory after repeated cycles. Driver caches can hold memory after disposal. A rising trend across repeated runs warrants investigation. Reload for a fresh context. The benchmark records getContext, scene imports, CPU model construction and renderer setup separately. Setup includes first draw and synchronous readback. Repeat runs use a warm context and module cache.
7. Finally, check actual homepage and district controls, tier changes, pause/resume, motion reduction, tab suspension and illustrated mode in the browser. The benchmark uses a fixed draw budget with no idle cap, stars or DOM labels. Its animation callback intervals measure browser pacing, not isolated GPU execution time. Test iOS Safari and Android Chrome on physical hardware before making mobile performance claims.

See [NVIDIA System Management Interface](https://docs.nvidia.com/deploy/nvidia-smi/index.html), [PRIME render offload](https://download.nvidia.com/XFree86/Linux-x86_64/570.124.04/README/primerenderoffload.html) and [WebGL renderer identification](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info).

## Regression record

Run the Node checks from the repository root with Node 24. Local HTTP tests use the same server as the site. Keep the archive tab in front and allow it to finish decoding the original media.

```bash
node --test tests/gestures.mjs tests/worlds.mjs
python3 tests/offline/check.py
python3 tests/offline/check.py --proofs /tmp/atlas-proofs-v3
```

The optional offline checks require Linux, Node, Python 3.9+, Mesa EGL/GLES3 and llvmpipe. The proof command also uses ImageMagick's convert and requires a new output directory. It writes transparent PNGs without changing site assets. The recorder captures the production draw commands into a private temporary directory. Mesa replays them, checks shader compilation, framebuffer state, GL errors and alpha coverage. This catches rendering defects without exercising browser validation, mobile drivers or physical graphics hardware. The shipped WebPs are curated and compressed, so allow for small lighting and encoder differences when comparing proofs.

| Check | Observed on the development build |
| --- | --- |
| Node 24.24.0 | 23/23 passed, including gesture handling, ownership, 260 centre picks, camera interpolation, geometry buffers, quality changes and static link checks |
| [Layout](http://127.0.0.1:8000/tests/layout.html) | Chrome 156 on Linux, 56/56 route and width combinations, including 49 story and gallery dialog pairs. Widths of 320, 360, 390, 768, 920, 1024 and 1366 CSS pixels |
| [Archive](http://127.0.0.1:8000/tests/archive.html) | 11/11 groups in 123.313 s, including 52 stories, 64 media files, 7 multi-image galleries, 19 filters, 19 bookmarks, 3 project links, 34 timeline links, both contact links and the old events bookmark. This is test duration, not load time |
| Preservation | Byte comparison against the original content data, landmark directory, SVG and 64 source media files passed. No lost public bookmarks in the archive checks |
| Browser graphics | 8 model builds, 156 projected target picks, 0 failed. WebGL2 was unavailable in this Chrome environment. All 8 browser rendering checks skipped |
| Offline software graphics | Mesa 25.0.7, GLES 3.2 llvmpipe. 24/24 scene and tier combinations at 930 × 600 and 27/27 camera views at 2480 × 1600 passed. The separate 18-second film is a scripted offline sequence |
| Accessibility and security | Control names, image alternatives, dialog focus, gallery controls, local scripts, external link isolation and valid route IDs checked. No formal WCAG audit, screen reader session or security penetration test |

An early check exposed an unlabelled empty image in the closed viewer. The empty state now uses an empty alt attribute. Two birthdays in consecutive years share a title. The chronological test now uses card identity and checks the status as well as the title. During overlapping runs the browser also reported a dialog timeout and transient failed frame or script loads. The final isolated run finished with no errors. The transient cause was not established. A separate keyboard check followed the Maker District landmark to Autonomous Snake, started and stopped playback, then used Escape twice. Focus returned to the thumbnail and then to Open story.

The six additional districts each load approximately 119–120 kB of compressed scene JavaScript including the shared renderer and Three.js core, before browser caching. This is a sum of local gzip level 9 file sizes, excluding shared page scripts. Their overview WebPs range from 163,532 to 198,686 bytes. Network transfer and time to interactive depend on hosting and device.

The following figures come from one browser model run and the exact typed-array sizes submitted by the renderer. Build time measures CPU scene construction only, with noisy shared host scheduling. Mesh bytes exclude CPU picking copies, textures, MSAA, backbuffers and driver overhead. Draw counts are for a single colour pass. High with water adds a second scene pass. Static shadow setup has separate draws.

| Scene | Triangles | Instances | Mesh bytes | Draws | CPU build ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| City | 72,145 | 2,769 | 1,939,504 | 7 | 216.1 |
| Engineering | 53,656 | 2,277 | 1,262,428 | 11 | 86.8 |
| Innovation | 45,552 | 2,261 | 1,277,296 | 5 | 99.1 |
| Industry | 26,716 | 1,430 | 659,424 | 5 | 85.9 |
| Memories | 43,508 | 2,289 | 605,280 | 5 | 28.4 |
| Milestones | 35,296 | 1,622 | 919,776 | 6 | 40.7 |
| Maker | 29,656 | 1,694 | 574,264 | 6 | 40.2 |
| Campus | 51,124 | 2,014 | 922,704 | 6 | 76.5 |

At `4ba6547`, the same city and Engineering source geometry used 5,224,976 and 3,356,428 mesh bytes, with 4 and 9 draws. Instancing reduced those uploads by 62.9% and 62.4% respectively. The additional draw calls and optional mirror pass must be profiled on target hardware before drawing conclusions about speed.
