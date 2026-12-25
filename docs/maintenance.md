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

Store approved photos in `assets/photos/`. Use relative paths (no leading slash) so the site also works at the GitHub Pages project path. Compress photos and strip unnecessary location metadata before uploading. The district's `badge` is editable text; update it when the story count changes.

To edit the hero or chronological timeline, open `index.html`. The city SVG is embedded there so selection and highlighting remain easy to wire. The style rules are in `css/styles.css`.

## Change the sky

In `js/starfield.js`, the `count` calculation controls the star density, `palette` controls colour, and `vx` / `vy` control drift. The animation is capped at about 30 FPS, stops in hidden tabs and honours reduced-motion preferences. Change one variable at a time and check text readability and responsiveness.

## Update GitHub

Preview locally before committing. In the repository:

```bash
git status
git diff
git add index.html css js assets
git commit -m "Update university stories"
git push
```

Include `README.md` or `docs/` in the add command if you changed those. If working from more than one computer, sync your branch with GitHub before making edits. After the push, check the repository's Actions/Pages deployment status and open the live site.

## Pre-publication checks

- Verify the names, dates, statuses and personal contributions in each story.
- Distinguish ongoing projects from completed projects. Do not report competition results prematurely.
- Share photographs only with appropriate permission. Do not publish confidential technical details, private trip information, IDs, or embedded location metadata.
- Check all district selectors, optional story links, and mobile layout.
- Check pause/resume stars and the reduced-motion setting.
- Retain the existing GitHub profile/portfolio repository separately.

## Future development

Replace the vector artwork only when a stronger scene is ready. Retain keyboard/touch navigation and a static fallback. Individual story pages can be introduced later using the optional `url` field.
