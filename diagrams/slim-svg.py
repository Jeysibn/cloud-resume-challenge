"""Drop draw.io's PNG fallbacks for HTML labels (only used by browsers without
<foreignObject> support) so exported SVGs stay small enough for the site."""
import re
import sys

FALLBACK = re.compile(r'(</foreignObject>)<image [^>]*?xlink:href="data:image/png;base64,[^"]*"[^>]*?/>')

for path in sys.argv[1:]:
    with open(path, encoding="utf-8") as f:
        svg = f.read()
    slim = FALLBACK.sub(r"\1", svg)
    with open(path, "w", encoding="utf-8") as f:
        f.write(slim)
    print(f"{path}: {len(svg) // 1024} KiB -> {len(slim) // 1024} KiB")
