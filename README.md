# Kiwi Keys (alternative brand version)

Static site in `public/`: playable keyboard, drums, synth voices, NZ native bird voices including tūī, dawn chorus, Build Book 1, accessibility and responsive features, spoon-key hunt and tangible-keys story.

Placeholder kiwi SVG artwork in `public/images.js`, ready to swap for final art. Footer domain is a placeholder (kiwi-keys.example); domain/trademark not yet checked.

## Host on GitHub Pages
1. Create a public repo, e.g. `kiwi-keys`.
2. Copy contents of `public/` to repo root (index.html, app.js, styles.css, images.js, _headers) plus this README, commit and push to `main`.
3. Settings > Pages > Deploy from a branch > main / (root).
4. Site appears at https://<user>.github.io/kiwi-keys/

Note: waitlist/feedback forms POST to `/api/*`; GitHub Pages is static, so wire forms to Cloudflare Functions/D1 or a form service before relying on them.
