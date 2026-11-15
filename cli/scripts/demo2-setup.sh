#!/usr/bin/env bash
# Creates the second demo project from nothing: a Vite + Vue project that uses vue-router, Pinia,
# vue-i18n, ofetch and a Django REST style backend, with kit items installed by `kit add`.
# Usage: scripts/demo2-setup.sh <relative-target-dir>     (every command is echoed)
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$1"
SRC="${DEMO2_SRC:-$KIT/../demos/second}"   # the hand-written files of the demo

# CORE=1: the framework-free items come from @masarat-tech/kit-core (linked from ../core), not copies.
CORE_DIR="$KIT/../core"

# REGISTRY=1: use the published packages (tag next) instead of this checkout: `npx @masarat-tech/kit@next`
# runs the CLI and @masarat-tech/kit-core comes from the registry. It implies CORE=1.
if [ "${REGISTRY:-0}" = "1" ]; then CORE=1; KITCMD=(npx --yes @masarat-tech/kit@next); else KITCMD=(node "$KIT/bin/kit.mjs"); fi

run() { echo "\$ $*"; "$@"; }

run pnpm create vite@latest "$TARGET" --template vue-ts --no-interactive
cd "$TARGET"
echo "\$ printf 'allowBuilds:\\n  vue-demi: false\\n  msw: false\\n' > pnpm-workspace.yaml"
printf 'allowBuilds:\n  vue-demi: false\n  msw: false\n' > pnpm-workspace.yaml
run pnpm install

if [ "${REGISTRY:-0}" = "1" ]; then run pnpm add @masarat-tech/kit-core@next
elif [ "${CORE:-0}" = "1" ]; then run pnpm add "file:$CORE_DIR"; fi

# Install the kit items; the command prints the pinned packages it needs
ITEMS="css/index ui/button ui/dialog ui/sonner form/input-text form/select form/phone data-table placeholders ErrorBoundary image utils/format utils/toast utils/sonnerNotifier utils/apiError lib/yup lib/labels lib/query-client composables/useDarkTheme composables/useDataTable composables/useDataInfiniteScroll infinite-scroll composables/useFormMedia"
echo "\$ ${KITCMD[*]} add $ITEMS --to ."
OUT=$("${KITCMD[@]}" add $ITEMS --to .)
echo "$OUT" | grep -v "^  [+~] " | tail -12
PKGS=$(echo "$OUT" | sed -n 's/^  pnpm add \([^-].*\)$/\1/p')
TOOLS=$(echo "$OUT" | sed -n 's/^  pnpm add -D \(.*\)$/\1/p')
run pnpm add $PKGS
run pnpm add -D $TOOLS

# This project's own stack
run pnpm add vue-router@^5.1.0 pinia@^3.0.4 vue-i18n@^11.4.8 ofetch @vee-validate/yup@^4.15.1
run pnpm add -D vitest@^4.1.10 jsdom@^29.1.1 @vue/test-utils@^2.4.11 msw@^2.15.0

# Project setup: the @ alias, Tailwind plugin, tsconfig paths and css import
run "${KITCMD[@]}" init --to .

# The hand-written files: the app, the backend wiring and the tests
mkdir -p src/pages src/api src/i18n src/stores tests
cp "$SRC"/src/{App.vue,App.spec.ts,main.ts,router.ts,setup.ts} src/
cp "$SRC"/src/api/http.ts src/api/ && cp "$SRC"/src/i18n/index.ts src/i18n/
cp "$SRC"/src/stores/ui.ts src/stores/ && cp "$SRC"/src/pages/OrdersPage.vue src/pages/
cp "$SRC"/src/components/CustomerDialog.vue src/components/
mkdir -p src/composables && cp "$SRC"/src/composables/useCan.ts src/composables/
cp "$SRC"/tests/{setup.ts,server.ts} tests/ && cp "$SRC"/vitest.config.ts .
rm -rf src/style.css src/components/HelloWorld.vue src/assets

# The hand-written files import the core items from the package too.
if [ "${CORE:-0}" = "1" ]; then
  echo "\$ rewrite @/ imports of core items in the hand-written files"
  node --input-type=module -e "
    import { readFileSync, writeFileSync } from 'node:fs';
    import { rewriteToPackage } from '$KIT/lib/core.mjs';
    const core = JSON.parse(readFileSync('$KIT/registry.json', 'utf8')).core;
    for (const f of process.argv.slice(1)) writeFileSync(f, rewriteToPackage(readFileSync(f, 'utf8'), core, f.replace(/^src\//, '')));
  " $(grep -rlE "from '@/" src tests --include=*.ts --include=*.vue | grep -E "^(src/(App|main|router|setup)|src/(api|i18n|stores|pages|composables)/|src/components/CustomerDialog|tests/)")
fi

run pnpm install
run pnpm exec vue-tsc --noEmit -p tsconfig.app.json
run pnpm exec vitest --run
run pnpm exec vite build
