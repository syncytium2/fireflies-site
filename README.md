# fireflies — public front page

Static site for `fireflies.tonydefazio.com`. Plain HTML: open `site/index.html` in a browser. Deployed with `npm run deploy` (Cloudflare Workers, assets only; see `wrangler.jsonc`).

**Every figure and number here comes from simulated data.** There are no recordings, and no parameter was fitted to real data. The groups (A–D) and the drug are invented.

- `site/index.html`: the page.
- `site/assets/`: figures (PNG) and the example model tables (`stats.json`). They are rendered by fireflies' own plotting and model code, from its `site/render-v0.R` and `site/simulate-demo.R`, which live in the private fireflies repository.

Status: v0 shows what the tool can do. Running it on your own data (v1) is planned, not built. Kenward-Roger degrees of freedom are under development.

This repository was started with fresh history on purpose. Do not merge or push anything from the private fireflies history into it.
