#!/usr/bin/env bash
# Copies Liquid Glass UI's framework-free engine into src/lib/vendor, verbatim, at one upstream
# commit. Rerun with a newer commit to refresh it, then diff upstream's .tsx files over the same
# range: the Svelte ports in src/lib follow them by hand (PORTING.md).
set -euo pipefail

COMMIT="${1:-$(cut -d@ -f2 "$(dirname "$0")/../src/lib/vendor/COMMIT" 2>/dev/null || echo bd3f6213581817b8f376e4183882c1b5e5683b1c)}"
REPO="bilalgursen/liquid-glass"
SRC="src/components/liquid-glass"
DEST="$(cd "$(dirname "$0")/.." && pwd)/src/lib/vendor"

FILES=(
  engine.ts
  dom-snapshot.ts
  glass-gather.ts
  glass-sweep.ts
  glass-wave-model.ts
  glass-wave-renderer.ts
  controls/glass/draw.ts
  controls/glass/physics.ts
  controls/glass/refractionMap.ts
  controls/glass/runtime.ts
  controls/glass/tokens.ts
)

fetch() {
  curl --fail --silent --show-error --location "https://raw.githubusercontent.com/$REPO/$COMMIT/$1"
}

rm -rf "$DEST"
mkdir -p "$DEST/controls/glass"
for f in "${FILES[@]}"; do
  fetch "$SRC/$f" > "$DEST/$f"
done
fetch LICENSE > "$DEST/LICENSE"
echo "$REPO@$COMMIT" > "$DEST/COMMIT"
echo "vendored ${#FILES[@]} files from $REPO@$COMMIT"
