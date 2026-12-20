# fireflies — public front page

Static site for `fireflies.tonydefazio.com`. Deployed with `npm run deploy` (Cloudflare Workers, assets only; see `wrangler.jsonc`). To preview locally, serve the folder (for example `python3 -m http.server -d site`) rather than opening the file: the model tables load `assets/stats.json` with `fetch`, which browsers block for `file://` pages.

**Every figure and number here comes from simulated data.** There are no recordings, and no parameter was fitted to real data. The groups (A–D) and the drug are invented.

- `site/index.html`: the front page.
- `site/agents/index.html`: the page for coding agents (`/agents/`): how to install and drive the `fireflies` command from [fireflies-r](https://github.com/syncytium2/fireflies-r). Its sample output is real output of fireflies 0.2.0 on that package's simulated data.
- `site/llms.txt`: a plain-text summary for language models, in the llms.txt format, linking to fireflies-r's docs.
- `site/_headers`: Cloudflare response headers (caching, basic security headers).
- `site/assets/`: figures (PNG; the `-m` files are the phone layout) and the example model tables (`stats.json`, rounded to 4 decimals). They are rendered by fireflies' own plotting and model code, from its `site/render-v0.R` and `site/simulate-demo.R`, which live in the private fireflies repository on its `site-v0` branch.

Model shown: `y ~ group * treatment + (1|mouse) + (1 + treatment|slice) + (1|roi)`, fit with `afex::mixed` and Kenward-Roger degrees of freedom; drug-vs-baseline contrasts from `emmeans`, Bonferroni across the four groups.

Status: the site shows what the tool makes. The first packaged part, the export checker, is released as [fireflies-r](https://github.com/syncytium2/fireflies-r) 0.1.0 (doi:10.5281/zenodo.25205043). Plotting and models are in the development version of fireflies-r (R functions and the commands `fireflies plot` and `fireflies stats`, not in a release); running them in a browser is planned, not built. The model shown here is not the package's default. Kenward-Roger itself is an established method; what is still in development is fireflies' own validation of these models on real recordings, and running them in a browser.

## Keeping the site and the package in step

fireflies-r owns the facts: version, dependencies, exported functions, commands, DOI, default model. `tools/check-sync.mjs` reads them from the package and fails if this site, or the package's own docs, say otherwise.

- `npm run check`: against the working copy in `../fireflies-r`.
- `npm run deploy` runs the same check first, against the package's published `main`, and stops on a mismatch. Push fireflies-r first, then deploy.
- A GitHub Action in each repository runs it on every push to `main`.

It checks listed facts, not meaning: a new claim needs a new check.

This repository was started with fresh history on purpose. Do not merge or push anything from the private fireflies history into it.
