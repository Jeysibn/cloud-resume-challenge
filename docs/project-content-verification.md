# Project content verification record

Last checked: 2026-12-01. Sources were checked read-only: the local clones, GitHub files on `main`, PRs and Actions run history. External repositories were not changed.

| Project | Selected engineering challenge | Supporting evidence | Verification status | Limitations |
| --- | --- | --- | --- | --- |
| AWS Cloud Resume Challenge | Private-origin hosting with keyless, least-privilege releases | `infra/terraform/github-actions.tf` (OIDC trust pinned to the ID-qualified `main` subject; role limited to `ListBucket`/`PutObject` on the site bucket and `CreateInvalidation` on one distribution), `infra/terraform/main.tf` (public access block, OAC, bucket policy scoped to the distribution), `.github/workflows/deploy-v2.yml` (PR validation; deploy only on `workflow_dispatch` from `main`), PR #3, `docs/deployment-runbook.md` | Verified | No branch protection or environment approval; Terraform and Lambda deploys are manual; OIDC provider is a pre-existing data source |
| Homelab GitOps | Reproducible cluster rebuilds gated on a network acceptance test | `kubernetes/bootstrap/verify-cluster-network.sh` (fails with "Do not install Argo CD or workloads"), `install-k3s.sh`, `install-argocd.sh`, sync-wave annotations in `kubernetes/applications/*.yaml`, `.github/workflows/k3s-ci.yml`, `terraform-ci.yml`, `docs/Bootstrap-Incident-2026-09-07.md` | Verified | Single node, so no HA or DR. `kubeconform -ignore-missing-schemas` does not schema-check CRDs. Bootstrap is not run in CI. The rebuild time is not benchmarked |
| MoniKey | Provenance-checked cross-repository GitOps promotion | `monikey/.github/workflows/ci.yml` (sha-tagged GHCR), `deploy.yml` (dispatch is skipped while the token is unset), `homelab-gitops/.github/workflows/monikey-release.yml`, `scripts/monikey_release.py`, homelab-gitops PR #120 (merged) | Partially verified | The `repository_dispatch` path is disabled, so releases are manually dispatched. CI and release workflow runs were confirmed, but live pod health is a docs claim only |
| NOC Report Builder | Keeping AI-written reports bound to real evidence (existing claim, restructured) | None accessible | **Blocked** | `github.com/Jeysibn/noc-report` returns 404 (private or missing). No local clone exists. NOC Operations Hub was deliberately excluded because it is a different project. The page shows a "not publicly accessible" banner and does not link the repository |

## Replaced challenges

| Project | Previous challenge | Reason |
| --- | --- | --- |
| AWS | Concurrent visit double counting (DynamoDB transactions) | The conditional-transaction code is real but narrow. The hosting and release design shows more of the engineering, and every part of it is evidenced at file and line level. |
| Homelab | Calico UDP NOTRACK broke UDP Service NAT | Real and documented, but a single fix. It is still described in the knowledge base. |
| MoniKey | Card payments double-counted as spending | A domain-modelling fix. The cross-repository delivery shows more of the platform engineering. |

## Candidates considered and not used

- **AWS privacy-conscious visitor analytics** (HMAC digest, 24-hour active window, 90-day reset and TTL): evidenced in PRs #11, #13, #14 and #16 and in `lambda_function.py`. It is presented as the "Visitor analytics" diagram tab rather than as the main challenge, because the design went through several revisions.
- **Homelab Longhorn multipath incident** (`docs/Longhorn-Multipath-Incident-2026-09-08.md`): documented, but narrower than the bootstrap gate.
- **Fully automatic MoniKey deployment:** not substantiated. The dispatch token is unset and releases are started by hand. Not claimed.

## Screenshots

The MoniKey screenshots (`frontend/app/public/screenshots/monikey/`) are crops of `monikey/docs/quality/screenshots/kakeibo-acceptance/real-api-*.png` and `after-fix-kakeibo-1024.png`. `KAKEIBO_BROWSER_ACCEPTANCE.md` states that every record shown is fictional. Bank card artwork in `frontend/public/card-art` was excluded. No real screenshots were available for the other projects, so they use architecture diagrams and flow views. Those are labelled as diagrams, not screenshots.
