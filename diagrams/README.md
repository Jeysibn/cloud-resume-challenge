# Architecture diagrams

Editable draw.io sources for the draw.io diagrams on the portfolio.

- Open a `.drawio` file at <https://app.diagrams.net>, in draw.io desktop, or with the
  VS Code "Draw.io Integration" extension.
- Run `./export.sh` (needs Docker; prefix with `sudo` if required). It exports light and dark
  SVGs plus PNGs to `export/`, strips draw.io's PNG text fallbacks from the SVGs, and copies
  them into `frontend/app/public/architecture/` (dark copies get a `-dark.svg` suffix).

| File | Published as | Shows |
| --- | --- | --- |
| `aws-runtime.drawio` | `portfolio/runtime.svg` | CloudFront + private S3, and the visitor counter API |
| `aws-delivery.drawio` | `portfolio/delivery.svg` | Frontend release and reviewed Terraform release |
| `homelab-system.drawio` | `homelab/system.svg` | Proxmox → VM → k3s, with network, workloads, observability |
| `homelab-gitops.drawio` | `homelab/gitops.svg` | Validate, provision, bootstrap, reconcile |
| `monikey-application.drawio` | `monikey/application.svg` | Traefik → frontend / API → PostgreSQL |
| `monikey-gitops.drawio` | `monikey/gitops.svg` | CI to GHCR, reviewed promotion, Argo CD |
| `monikey-database.drawio` | `monikey/database.svg` | The four tables and their foreign keys |
| `noc-overview.drawio` | `noc-operations-hub/overview.svg` | Overview |
| `noc-intake.drawio` | `noc-operations-hub/intake.svg` | Log analysis |
| `noc-knowledge.drawio` | `noc-operations-hub/knowledge.svg` | Knowledge & AI |
| `noc-reports.drawio` | `noc-operations-hub/reports.svg` | Reports |
| `noc-automation.drawio` | `noc-operations-hub/automation.svg` | Automation |
| `noc-runtime.drawio` | `noc-operations-hub/runtime.svg` | Runtime |

The discontinued project diagrams are archived in `docs/archive/noc-report/`.
