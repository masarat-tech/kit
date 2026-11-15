#!/usr/bin/env bash
# Creates a fresh Vue project, installs kit items into it with `kit add`, and checks the result.
# Usage: scripts/demo-setup.sh <target-dir>     (every command is echoed)
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$1"
DEMO_SRC="${DEMO_SRC:-$KIT/../demos/app}"   # App.vue and tests written for the demo

run() { echo "\$ $*"; "$@"; }

# 1. A plain Vite + Vue + TypeScript project
run pnpm create vite@latest "$TARGET" --template vue-ts --no-interactive
cd "$TARGET"
run pnpm install

# pnpm 11 stops on dependency build scripts it was not told about (vue-demi comes with the kit's packages)
echo "\$ printf 'allowBuilds:\\n  vue-demi: false\\n' > pnpm-workspace.yaml"
printf 'allowBuilds:\n  vue-demi: false\n' > pnpm-workspace.yaml

# 2. Preview what the items need (nothing is written)
ITEMS="css/index ui/button ui/dialog ui/sonner form/input-text form/input-password form/select form/file-upload form/date-picker form/phone data-table placeholders ErrorBoundary image utils/format utils/toast utils/sonnerNotifier composables/useDarkTheme lib/yup lib/labels"
run node "$KIT/bin/kit.mjs" add $ITEMS --to . --dry-run | tail -8

# 3. Install them. The command prints the pinned packages, and these are the lines it printed:
OUT=$(node "$KIT/bin/kit.mjs" add $ITEMS --to .)
echo "\$ node $KIT/bin/kit.mjs add $ITEMS --to ."
echo "$OUT" | grep -v "^  [+~] " | tail -8
PKGS=$(echo "$OUT" | sed -n 's/^  pnpm add \([^-].*\)$/\1/p')
TOOLS=$(echo "$OUT" | sed -n 's/^  pnpm add -D \(.*\)$/\1/p')
run pnpm add $PKGS
run pnpm add -D $TOOLS

# 4. Test tooling for the demo (the demo's tests need vee-validate's yup adapter for its own form)
run pnpm add -D vitest@^4.1.10 jsdom@^29.1.1 @vue/test-utils@^2.4.11 @vee-validate/yup@^4.15.1

# 5. Project setup: the @ alias, Tailwind plugin, tsconfig paths and css import
run node "$KIT/bin/kit.mjs" init --to .

# 6. The demo page and its tests (App.vue uses Field.* from the generated components/form/index.ts)
mkdir -p tests
cp "$DEMO_SRC/vitest.config.ts" .
cp "$DEMO_SRC/tests/setup.ts" tests/
cp "$DEMO_SRC/src/App.vue" "$DEMO_SRC/src/App.spec.ts" src/
# the Vite template's own stylesheet (init warned about it): drop the import and the files
grep -v "style.css" src/main.ts > src/main.ts.tmp && mv src/main.ts.tmp src/main.ts
rm -f src/style.css src/components/HelloWorld.vue

# 7. Check it
run pnpm install
run pnpm exec vue-tsc --noEmit -p tsconfig.app.json
run pnpm exec vitest --run
run pnpm exec vite build
