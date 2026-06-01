# Ledger Lens — product one-pager

The standalone marketing page for **Ledger Lens**, built on the Aonami Labs
product one-pager template. It's a static site — no framework, no build step —
that renders entirely from a single content object.

## Files

| File | What it is |
|------|-----------|
| `index.html` | Document shell + font links. Mounts `#app`. |
| `styles.css` | The Aonami Labs marketing skin (light page, dark cinematic hero, serif headline). |
| `main.js` | Generic renderer — builds every section from `content.js`. |
| `content.js` | **The only file you normally edit.** All copy, links, and status live here. |

## Edit the page

Open `content.js` and change the `content` object. The whole page re-renders
from it. Key fields:

- `status` — `"live"`, `"in-progress"`, or `"featured"`. `in-progress` makes the
  Access button show **Coming soon**.
- `primaryCta` — the **Access** button. Set `url` to where the tool lives
  (e.g. `https://ledger-lens.aonamitech.com`). Set `url: null` to render a
  disabled "Coming soon" button.
- `githubUrl` — the **GitHub** button. Defaults to `https://github.com/{ORG}/{slug}`.
- `how` — exactly 3 steps. `features` — 3 to 6. `faqs` — 3 to 5.
- `image` — a file under this folder (e.g. `"hero.jpg"`), or `null` for the
  on-brand gradient fallback.

No rebuild needed — refresh the browser.

## Run locally

```bash
# from this folder
npx serve .
# or
python3 -m http.server 8891
```

Then open the printed URL. You can also just double-click `index.html`.

## Deploy

It's static, so deploy the folder as-is to Vercel, Netlify, or GitHub Pages.
Point the product subdomain (e.g. `ledger-lens.aonamitech.com`) at it.

## License

MIT — see `LICENSE`.
