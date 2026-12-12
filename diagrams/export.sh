#!/usr/bin/env bash
# Export every .drawio file here, slim the SVGs and publish them to the site.
#   ./export.sh   light + dark SVGs and PNGs into ./export, then copy SVGs into the site
# Uses the rlespinasse/drawio-export image, so draw.io need not be installed.
# Prefix with `sudo` if your user cannot reach the Docker socket.
set -euo pipefail
cd "$(dirname "$0")"

docker run --rm -v "$PWD:/data" rlespinasse/drawio-export -f svg --border 24 --remove-page-suffix -o export
docker run --rm -v "$PWD:/data" rlespinasse/drawio-export -f svg --svg-theme dark --border 24 --remove-page-suffix -o export/dark
docker run --rm -v "$PWD:/data" rlespinasse/drawio-export -f png --border 24 --remove-page-suffix -o export
python3 -I slim-svg.py export/*.svg export/dark/*.svg

# Source file -> path the site serves (see content/portfolio.json).
site=../frontend/app/public/architecture
declare -A publish=(
  [aws-runtime]=portfolio/runtime.svg
  [aws-delivery]=portfolio/delivery.svg
  [homelab-system]=homelab/system.svg
  [homelab-gitops]=homelab/gitops.svg
  [monikey-application]=monikey/application.svg
  [monikey-gitops]=monikey/gitops.svg
  [monikey-database]=monikey/database.svg
  [noc-overview]=noc-operations-hub/overview.svg
  [noc-intake]=noc-operations-hub/intake.svg
  [noc-knowledge]=noc-operations-hub/knowledge.svg
  [noc-reports]=noc-operations-hub/reports.svg
  [noc-automation]=noc-operations-hub/automation.svg
  [noc-runtime]=noc-operations-hub/runtime.svg
)
# Each diagram ships twice: name.svg (light) and name-dark.svg; the site
# shows whichever matches its theme toggle.
for name in "${!publish[@]}"; do
  target="$site/${publish[$name]}"
  cp "export/$name.svg" "$target"
  cp "export/dark/$name.svg" "${target%.svg}-dark.svg"
done
echo "Published ${#publish[@]} diagrams to $site"
