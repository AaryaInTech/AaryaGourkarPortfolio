# Aarya Gourkar — 2.5D Portfolio

A clone of the main portfolio, reskinned as a retro pixel operating system. Same zero-dependency stack (HTML, CSS, vanilla JS). The original site is untouched in the parent folder.

This version adds window chrome, tactile press-buttons, a `LANDSCAPE.EXE` splash with a draggable start dialog, mouse parallax, an optional CRT scanline toggle, an RPG status card on Home, and a character-select project picker with a claw pull.

Preview from this folder:

```bash
python3 -m http.server 8099
```

Then open `http://localhost:8099`.

---

# Aarya Gourkar — Portfolio Website

A lightweight, retro-themed personal portfolio built with vanilla HTML, CSS, and JavaScript. Designed as a zero-dependency static Single Page Application (SPA) ready to host on GitHub Pages.

## Features

- **Retro gaming aesthetic** with `Press Start 2P`, `VT323`, and `Orbitron` fonts and a pink (`#e83e8c`) & green (`#4caf50`) palette
- **Splash screen** with an animated `START` button
- **Custom pixel cursor** on desktop pointer devices (automatically disabled on touch screens and inside text inputs)
- **Dark / light mode** with system-preference detection (`prefers-color-scheme`) and `localStorage` persistence
- **Hash-based SPA navigation** (`#home`, `#experience`, `#about`, `#work`, `#certs`, `#contact`) with deep-link support and smooth CSS transitions
- **Data-driven sections** — skills, projects, and certifications load dynamically from `data.json` using XSS-safe DOM APIs (`createElement` + `textContent`)
- **Responsive & accessible** mobile slide-out drawer with `aria-expanded`, `aria-current="page"`, and `Escape` key support
- **Contact form** that opens the visitor's email client via `mailto:` with fields pre-filled

## Tech Stack

- **HTML5**
- **CSS3** (precompiled **Tailwind CSS** v3.4 + CSS variables for theming)
- **Vanilla JavaScript** (no frameworks or runtime dependencies)
- **GitHub Pages** (static hosting)

## Project Structure

```text
.
├── index.html             # Markup and static sections (Home, Experience, Contact)
├── app.js                 # SPA routing, data loading, theme toggle, cursor, form handler
├── data.json              # Dynamic data for skills, projects, and certifications
├── styles.css             # Precompiled Tailwind + custom retro styles
├── styles.src.css         # Source CSS for rebuilding Tailwind
├── tailwind.config.js     # Tailwind CSS configuration
├── photo.jpeg             # Profile photo
├── .nojekyll              # Disables Jekyll processing on GitHub Pages
└── README.md
```

## Live Deployment (GitHub Pages)

No build step or backend is required:

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select `main` and `/ (root)`, then click **Save**.

Your site will be published at:
- `https://<username>.github.io/<repository>/` (project site), or
- `https://<username>.github.io/` (if the repo is named `<username>.github.io`).

## Local Preview

Because `app.js` loads `data.json` with `fetch('./data.json')`, serve the folder over HTTP instead of opening `index.html` via `file://`:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Customization

- **Skills, projects, and certifications:** Edit [`data.json`](data.json). Project links must start with `http://` or `https://`.
- **Bio, experience, contact links, and photo:** Edit [`index.html`](index.html) (or replace `photo.jpeg`).
- **Colors and fonts:** Update the CSS variables in [`styles.css`](styles.css) (or edit [`styles.src.css`](styles.src.css) and recompile Tailwind using [`tailwind.config.js`](tailwind.config.js)).
- **Adding a new section:**
  1. Add a `<section id="your-page" class="page ...">` element in `index.html`.
  2. Add `'your-page'` to `pageIds` in `app.js`.
  3. Add matching desktop and mobile nav buttons in the header.

## Contact

- **Email:** [aarya.gourkar05@gmail.com](mailto:aarya.gourkar05@gmail.com)
- **LinkedIn:** [aarya-gourkar](https://www.linkedin.com/in/aarya-gourkar-660097259/)
- **GitHub:** [@aaryaintech](https://github.com/aaryaintech)

## License

MIT License — feel free to fork and adapt this portfolio for your own use.
