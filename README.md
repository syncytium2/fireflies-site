# fireflies — public front page

Static site for `fireflies.tonydefazio.com`. Deployed with `npm run deploy` (Cloudflare Workers, assets only; see `wrangler.jsonc`). To preview locally, serve the folder (for example `python3 -m http.server -d site`) rather than opening the file: the model tables load `assets/stats.json` with `fetch`, which browsers block for `file://` pages.

**Every figure and number here comes from simulated data.** There are no recordings, and no parameter was fitted to real data. The groups (A–D) and the drug are invented.

- `site/index.html`: the page.
- `site/_headers`: Cloudflare response headers (caching, basic security headers).
- `site/assets/`: figures (PNG; the `-m` files are the phone layout) and the example model tables (`stats.json`, unrounded). They are rendered by fireflies' own plotting and model code, from its `site/render-v0.R` and `site/simulate-demo.R`, which live in the private fireflies repository on its `site-v0` branch.

Model shown: `y ~ group * treatment + (1|mouse) + (1 + treatment|slice) + (1|roi)`, fit with `afex::mixed` and Kenward-Roger degrees of freedom; drug-vs-baseline contrasts from `emmeans`, Bonferroni across the four groups.

Status: the site shows what the tool makes. Running it on your own data is planned, not built. Kenward-Roger itself is an established method; what is still in development is fireflies' own validation of these models on real recordings, and running them in a browser.

This repository was started with fresh history on purpose. Do not merge or push anything from the private fireflies history into it.
