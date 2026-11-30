#!/usr/bin/env bash
# Export every .drawio file in this folder to SVG and PNG under ./export.
# Uses the rlespinasse/drawio-export image, so draw.io need not be installed.
# Prefix with `sudo` if your user cannot reach the Docker socket.
set -euo pipefail
cd "$(dirname "$0")"
docker run --rm -v "$PWD:/data" rlespinasse/drawio-export -f svg -o export
docker run --rm -v "$PWD:/data" rlespinasse/drawio-export -f png --scale 1.5 -o export
