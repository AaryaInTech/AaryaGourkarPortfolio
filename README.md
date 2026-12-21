# Aarya Gourkar - Portfolio Website

A portfolio website showcasing my projects, skills, certifications, and contact information. Built with a clean separation between frontend and backend, featuring a retro gaming aesthetic with smooth animations and dark mode support.

## 🎨 Design Philosophy

The website features a **retro gaming aesthetic** with:
- **Pixel-style custom cursor** that changes color on hover
- **Press Start 2P** font for headings (retro gaming feel)
- **VT323** monospace font for body text (readable, game-like)
- **Dancing Script** for the hero title (elegant contrast)
- **Pink (#e83e8c) and Green (#4caf50)** color scheme
- **Smooth GSAP animations** for page transitions
- **Dark mode support** with seamless transitions
- **Splash screen** with game-style START button

## 📁 Project Structure

```
porfolioWebsite/
├── index.html             # Main HTML file
├── styles.css             # Compiled CSS styles (Tailwind + custom)
├── styles.src.css         # Source CSS for rebuilding Tailwind
├── tailwind.config.js     # Tailwind CSS configuration
├── app.js                 # JavaScript application logic
├── data.json              # Portfolio data (skills, projects, certifications)
├── photo.jpeg             # Profile image
├── .nojekyll              # Disables Jekyll processing on GitHub Pages
└── README.md              # This file
```

## 🚀 Deployment (GitHub Pages)

This is a static site with no backend or build step required.

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select your default branch (`main`) and `/ (root)` folder, then click **Save**.

Your site will be live at `https://<username>.github.io/<repository>/` (or `https://<username>.github.io/` if named `<username>.github.io`).

## 💻 Local Preview

Run any static file server from the project root (opening `index.html` directly via `file://` may block `fetch('./data.json')`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## 🎯 How It Works

- **Splash Screen:** Appears on load; clicking **START** fades it out and opens the active page (defaults to `#home`, or respects a deep link like `#work`).
- **Dynamic Content:** `app.js` fetches `./data.json` and renders Skills, Projects, and Certifications using safe DOM APIs (`createElement` + `textContent`).
- **Navigation (SPA Routing):** Clicking a nav link updates the URL hash, animates between sections, and highlights the active link (`aria-current="page"`).
- **Dark Mode:** Toggles `.dark` on `<body>`, defaults to your system preference, and persists the choice in `localStorage`.
- **Custom Cursor:** Enabled on desktop pointer devices and hidden on touch screens and inside text inputs.
- **Contact Form:** Opens the visitor's email client via `mailto:` with the name, email, and message pre-filled.

## 🎨 Customization

### Updating Portfolio Data
Edit `data.json` to update skills, certifications, and projects without touching HTML.

### Modifying Static Sections
Edit `index.html` to update your bio, experience timeline, contact links, or photo.

### Modifying Styles
Edit `styles.css` (or update `styles.src.css` and rebuild with Tailwind using `tailwind.config.js`).

### Adding New Pages
1. Add a `<section id="new-page" class="page ...">` in `index.html`.
2. Add `'new-page'` to `pageIds` in `app.js`.
3. Add matching desktop and mobile navigation buttons in the header.

## 🐛 Troubleshooting

- **Data not loading:** Open the site through a local server (`python3 -m http.server 8000`), not via `file://`, and confirm `data.json` is valid JSON.
- **New Tailwind classes not applying:** `styles.css` is precompiled — only use classes already present in it, or recompile Tailwind from `styles.src.css`.

## 👤 Author

**Aarya Gourkar**
- Email: aarya.gourkar05@gmail.com
- LinkedIn: [aarya-gourkar](https://www.linkedin.com/in/aarya-gourkar-660097259/)
- GitHub: [aaryaintech](https://github.com/aaryaintech)
