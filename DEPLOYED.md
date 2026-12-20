# Deployed

| | |
|---|---|
| **Worker** | `fireflies-site` |
| **Version ID** | `fee74b8b-0cea-4fd6-a1d1-b6f1f37f6a1b` (2026-12-19, site v0.5, commit `ac0c90f`: corrected claims about what the figure shows, which model it is, what is released and what the DOI covers; earlier `07c7b31c` (v0.4), `f37613b3` (v0.3), `1eaa4210` (v0.2), `c6f34419`, `b4ebafeb`, first deploy `5bb3d7bd`) |
| **Deployed** | first 2026-12-13; latest 2026-12-19 |
| **Site version** | 0.5 (shown in the footer; package.json still 0.1.0) |
| **Account** | Tony's Cloudflare account, the same one that serves tonydefazio.com |

## Live

- https://fireflies.tonydefazio.com: custom domain, created by this deploy. It resolved to nothing before.
- https://fireflies-site.tonydefazio.workers.dev: workers.dev.

## Checked on the first deploy (2026-12-13)

- `wrangler deploy` uploaded 13 new files (4 were identical PNGs already uploaded) and bound the custom domain.
- `dig @1.1.1.1 fireflies.tonydefazio.com` answers with Cloudflare A and AAAA records.
- **Not checked from here:** an HTTP fetch of the live page, because the deploying session could not run `curl`. Open the URL in a browser to confirm. As with www.tonydefazio.com, the certificate for a new custom domain can take up to about an hour.
