# Deployed

| | |
|---|---|
| **Worker** | `fireflies-site` |
| **Version ID** | `b4ebafeb-7b9f-410f-8163-f5798afa06c8` (2026-12-14: lead with the figure, order cells → slices → groups; first deploy `5bb3d7bd`) |
| **Deployed** | 2026-12-13 |
| **Site version** | 0.1.0 (v0: what the tool can do) |
| **Account** | Tony's Cloudflare account, the same one that serves tonydefazio.com |

## Live

- https://fireflies.tonydefazio.com: custom domain, created by this deploy. It resolved to nothing before.
- https://fireflies-site.tonydefazio.workers.dev: workers.dev.

## Checked on deploy day

- `wrangler deploy` uploaded 13 new files (4 were identical PNGs already uploaded) and bound the custom domain.
- `dig @1.1.1.1 fireflies.tonydefazio.com` answers with Cloudflare A and AAAA records.
- **Not checked from here:** an HTTP fetch of the live page, because the deploying session could not run `curl`. Open the URL in a browser to confirm. As with www.tonydefazio.com, the certificate for a new custom domain can take up to about an hour.
