# Moa Keys (alternative brand, working title, formerly the Kiwi Keys version)

IP-insurance alternative centred on Maria Moa of Toi Toi Valley, with Penny Pukeko, No Worries Weka, Kia and Kaha Kea and Piha Penguin as supporting cast. On-page brand is now Moa Keys for coherence with the lead character. Repo and URL are unchanged for now (wcdmanz-netizen/kiwi-keys, https://wcdmanz-netizen.github.io/kiwi-keys/). David can veto the Moa Keys rename.

Same product: shoebox-first spoon-key hunt, four-stage story build, flat-pack cardboard body, tangible moving keys arriving in the later stage, concert finish. Designed to be scalable and drop-shippable.

Static site in `public/` (index.html, app.js, styles.css, images.js, _headers). Playable keyboard, drums, native bird voices and dawn chorus, echo, loop and interactive Build Book 1 all run client-side, with accessibility features (skip link, keyboard operation, aria labels, reduced motion, forced colours).

Artwork is placeholder SVG in images.js (still a generic kiwi shape) and needs redoing for Maria Moa before any public use. Alt text and captions already name Maria.

## Host on GitHub Pages

Copy contents of `public/` to repo root, push to `main`, Pages from branch root.

## Caveats

- Waitlist and feedback forms POST to `/api/*`. GitHub Pages is static only, so forms will show an error until pointed at a backend.
- Footer domain is placeholder `moa-keys.example`. Moa Keys domain and trademark are unchecked, and the domain decision is parked until David has talked to Ian Kearney and Will Keys. Nothing bought.
- No references to the other brand or its characters remain in public files or this README (verified by grep, 30 Dec 2026).
