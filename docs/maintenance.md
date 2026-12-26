# Maintaining University City

## Edit a story

Open `js/content.js`. Each district has a `stories` array. Edit the title, status and description. For example, add an entry to the appropriate district (remember the comma between entries):

```js
{
  "title": "A memory worth keeping",
  "status": "2026",
  "description": "Write the story here."
}
```

Optional fields:

```js
"image": "assets/photos/my-approved-photo.webp",
"imageAlt": "A short description of the photograph",
"url": "https://example.com/my-public-project"
```

Store approved photos in `assets/photos/`. The story thumbnail preserves the full frame, and selecting it opens a larger photograph; Escape or Close dismisses the viewer. Use relative paths (no leading slash) so the site also works at the GitHub Pages project path. Compress photos and strip unnecessary location metadata before uploading. The district's `badge` is editable text; update it when the story count changes.

For multiple photos belonging to one experience, use `images` instead of `image` and `imageAlt`. Each item has `src`, `alt` and an optional `caption`:

```js
"images": [
  { "src": "assets/photos/team.webp", "alt": "Team photograph", "caption": "Team photo" },
  { "src": "assets/photos/award.webp", "alt": "Award certificate", "caption": "Award recognition" }
]
```

The story reader follows the current filter in chronological order. Each thumbnail opens directly. Select Enlarge to read a certificate, scroll inside the image, then choose Fit image to return to gallery navigation. Animated GIFs in assets/photos use a matching WebP still with the same basename in assets/atlas. Add that first frame when adding a new demo. Only Play demo requests the animated file. The viewer supports Previous/Next, left/right arrow keys, Escape and opening the original image for closer reading. Legacy single-image stories continue to work.

Review certificates, employee badges, research equipment/screens and competition images before publishing. Uploading a photograph to a public GitHub repository makes its original file accessible even if a story does not display it. Keep unapproved originals outside the repository.

To edit the hero or chronological timeline, open `index.html`. See the [district and graphics notes](worlds.md) for rendering, fallback artwork and local checks. Styles in `css/atlas.css` extend `css/styles.css`.

## Change the sky

In `js/starfield.js`, the `count` calculation controls the star density, `palette` controls colour, and `vx` / `vy` control drift. The animation is capped at about 16 updates per second, stops in hidden tabs and honours reduced-motion preferences. Change one variable at a time and check text readability and responsiveness.

## Update GitHub

Preview locally before committing. Check that the active branch is `development-v2`.

```bash
git status
git diff
git add index.html css js assets
git commit -m "Update university stories"
git push origin development-v2
```

Include `README.md` or `docs/` in the add command if you changed those. If working from more than one computer, sync your branch with GitHub before making edits. Review the development diff and run the tests. Keep the published site on its approved version.

## Pre-publication checks

- Verify the names, dates, statuses and personal contributions in each story.
- Distinguish ongoing projects from completed projects. Do not report competition results prematurely.
- Share photographs only with appropriate permission. Do not publish confidential technical details, private trip information, IDs, or embedded location metadata.
- Check all district selectors, optional story links, and mobile layout.
- Check pause/resume stars and the reduced-motion setting.
- Retain the existing GitHub profile/portfolio repository separately.

## Previous releases

The entries below describe earlier releases. All seven districts now have 3D environments and illustrated fallback views. The original SVG is retained at its existing URL.

## Explore and maintain the city map (V1.4)

The map has three levels: overview, district and landmark. Select a district or a map pin, then a numbered landmark. Each landmark filters the story section and exposes a list of stories that open in a dialog. Selecting a single-story landmark a second time opens that story directly. Use the District and Overview buttons to zoom back out. The conventional directory remains available.

`js/city-explorer.js` defines symbolic landmarks, their map coordinates and camera viewBoxes. The `landmark` property of each story in `js/content.js` connects the story to its location. Use an existing ID when adding a story. All stories still appear in the district overview even if a new story has no landmark assigned. To create a new landmark, add its ID, title, point and camera to the matching district; keep camera width:height at 1000:620.

For external media, add `url` and optionally `linkLabel` to a story. RobotX uses a direct YouTube link rather than a third-party video iframe.

The camera changes the SVG viewBox, not the underlying architecture. It does not simulate true 3D or permit free orbital navigation. Camera transitions honour reduced-motion preferences.

## V1.5 — District pages and journey chapters

The homepage map and five directory links now open `district.html?district=engineering` (or `innovation`, `industry`, `memories`, `milestones`). One shared `district.html` template renders all five destinations. Landmark coordinates are defined in `js/city-explorer.js`; the interactive district-page renderer and native story/photo dialogs live in `js/main.js`. `js/home.js` handles the overview's SVG click/keyboard navigation. Each district page shows every landmark collection and can zoom to individual landmarks. A second click on a selected numbered pin scrolls to its collection. The year-by-year chapter timeline, including expandable activity lists, is maintained in `index.html`. Highlights link directly to landmark anchors, e.g. `district.html?district=engineering#g1-tower`.

The map illustration used by district pages is `assets/city-map.svg`, extracted from the original homepage SVG without its interactive hit areas or labels. If editing the architectural artwork, update both the homepage artwork and this extracted asset; keep coordinates consistent. No 3D engine or third-party hosting is required.

To add another photo to a story that currently has one photo, convert `image`/`imageAlt` to an `images` array; include the original photo as the first element unless deliberately choosing a new cover. Each entry has `src`, `alt`, and optionally `caption`. The first photograph is the card cover, and the photo viewer displays every photograph in the array. Review all photographs for permissions and sensitive visible details before pushing. The V1.5 update does not redact the supplied images.

## V1.6 — Chronological district archive

The default archive displays all stories in ascending date order across the district, using normal row-major grid placement (left to right, then top to bottom). Map selection and archive filters select the same landmark; clearing the selection restores all stories. Shareable landmark hashes continue to open the corresponding filtered archive.

Add `"date": "2024-10"` to a story (YYYY, YYYY-MM or YYYY-MM-DD), using the start date for a multi-month experience or the recognition date for an award. If only an academic year is known, use `"academicYear": "2026/27"` instead. Academic-year-only stories use an August-start sorting convention, year-only and month-only entries appear after the more precisely dated entries in their period, and undated stories are placed last. For a year-only seasonal event with a reasonable approximate placement, optionally add `"sortHint": "2024-02"`; the displayed year is retained and marked approximate. These are ordering conventions, not fabricated event dates. The renderer sorts automatically; no manual reordering of the content array is required. Update date precision when you confirm the actual dates. Photos within an individual story retain their curated gallery order.

## V1.7 — Maker District and Campus Commons

The city now has seven districts. `projects` (Maker District) contains independent AI projects; `campus` (Campus Commons) contains teaching, student assistant, facilitation and community roles. Memory Gardens contains travel and friendship stories. Dean’s List letters are separate chronological entries. The two new city wings appear in both the inline SVG in `index.html` and `assets/city-map.svg`; update both artwork copies together when changing geometry. Landmark coordinates and camera boxes use the existing 1000 × 620 viewBox in `js/city-explorer.js`. The two new district themes and links are also registered in `js/main.js` and `js/home.js`.

Dates are stored separately from display text. Keep exact dates or month precision only where confirmed. The renamed China and Enitio photo assets match the corrected years. EE2071 and Autonomous Snake dates remain unconfirmed; no images have been supplied for the two self projects. Add photographs or public URLs later in `js/content.js`. Individual gallery photo order stays editorial; story cards are sorted by date. The old Memory Gardens `#events-square` route redirects to Campus Commons. Nanyang Crescent Hall and Mecatron YYSS roles are individual text entries until photographs are supplied.

## V1.8 — Leadership, coursework and friendship archive

NBW 2025 is a chairperson-focused story, sorted by the exhibition opening date (10 March 2025) rather than the start of the earlier subcommittee role. Its gallery includes the existing team photo and five additional event photographs/posters. The Snap Challenge poster is preserved as supplied; its printed timeline appears to contain an incorrect year. The nature walk poster contains an old registration QR code and is archival material, not a current event invitation.

The Undergraduate Laboratory Assistant story now lives in Industry Dock at `#research-teaching`, alongside the 5G research assistant story. The homepage chapter link follows this new location. Campus Commons retains the student assistant, facilitator and community roles. AMCISA 2024 appears as a programmer experience in Campus Commons and a separate friendship memory in Memory Gardens. LML is the name of the friend group, not an organization or district. Its first anniversary date is unconfirmed and is sorted last.

Coursework is dated to the confirmed academic year: EE2071 (AY2023/24), EE2073 and EE2104 (AY2024/25), and EE3180 DIP (AY2025/26). Academic-year-only entries retain approximate ordering. Confirm exact dates later if desired.

The supplied Crescent Hall image includes addressed mail. Only a cropped and strongly obscured derivative is included in `assets/photos/2025-nanyang-crescent-hall-privacy.webp`; keep the unmodified source outside the public repo. Other new photos are re-encoded without metadata, not otherwise redacted. Review consent and sensitive visible content before publishing. The first supplied image was a screenshot of the existing NBW card; it is not a new photo asset.

## V1.9 — Coursework, leadership history and project GIFs

NBW 2024 (March terrarium workshop, subcommittee) and NBW 2025 (chairperson) are separate entries under `#leadership-plaza`. EE1102 belongs to AY2023/24 and EE2101 to AY2024/25. LML’s first anniversary is April 2024; Escendo is January 2024; Enitio Tech runs June–July 2026; Autonomous Snake is November 2026. Micron runs January–May 2026. The replacement Crescent Hall photo supersedes the old privacy-protected crop.

Maker District uses the original animated GIFs stored in `assets/photos/`. The update installer retrieves them from pinned commits in the public project repositories and verifies Git blob hashes before writing them locally. No remote media is required at website runtime. Original sources:

- Flappy Bird: `weixiang1234/flappy-bird-ai`, `assets/gameplay.gif`, commit `6973c7a2a3b3f0ec168a06281a3a658bd50555c4`, blob `ea3f37ab3aefa04c09248c88b32fc659df35bf86`.
- Snake: `weixiang1234/neural-network-snake-game`, `assets/demo.gif`, commit `cef3f845dd3721eec4dc51356441ac9fdb242cda`, blob `bb0b384be196d898ebb507fda6b8f2f53cb3d3bd`.

To refresh a demo intentionally, copy the new GIF from the corresponding project repository, inspect it, and replace the local file. The image viewer supports GIFs as ordinary images. The starfield pause and reduced-motion settings do not pause GIF playback. Keep the original GIFs in Git and review their contents before publishing.
