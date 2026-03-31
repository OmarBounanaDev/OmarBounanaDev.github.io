# Vault Log — Static HTML Blog

This is a **zero‑dependency**, static HTML/CSS blog built to feel like a **modern digital vault**:

- Tall ceilings and heavy headings
- 2px, sharp‑cornered borders — no rounded corners
- Mineral palette: basalt background, bone text, oxblood and jade accents
- Serif body, industrial sans headers

## Files

- `index.html` — main index page with a list of posts and sidebar
- `posts/alma-tadema-spring.html` — featured post
- `posts/the-oracle.html` — featured post
- `posts/emptyarticle1.html` to `posts/emptyarticle9.html` — placeholder posts
- `styles.css` — all layout and color rules

## Palette Tweaks

All the key colors live at the top of `styles.css` as CSS variables:

- `--color-bg`
- `--color-text`
- `--color-accent-oxblood`
- `--color-accent-jade`
- `--color-border`

Change those and the entire vault shifts without touching any HTML.

## Local Preview

You can open `index.html` directly in a browser, or run any simple static file server, for example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## GitHub Pages

To publish:

1. Keep this static site in the repository root.
2. In GitHub: `Settings -> Pages -> Build and deployment`, select `Deploy from a branch`.
3. Choose `main` branch and `/ (root)` folder, then save.
4. Because this is static HTML/CSS/JS, no build step is required.

