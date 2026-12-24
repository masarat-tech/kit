// A layout says where the kit's files go in a project and how the project imports them. The
// registry has one shape (`components/…`, `composables/…`, `utils/…`, imports as `@/…`); a layout
// moves whole top-level folders and rewrites the imports of the copies to match. The lock file
// remembers the chosen layout, so update, remove and diff find the files again.
import { posix } from 'node:path';
import { KitError } from './errors.mjs';

/** `dirs`: registry folder -> folder under src (unlisted folders stay). `alias`: the import prefix of src. */
export const LAYOUTS = {
  standard: {
    description: 'src/components, src/composables, src/utils … imported as @/… (the starters, Nuxt, Next)',
    dirs: {},
    alias: '@/',
  },
  'domain-driven': {
    description: 'everything shared lives in src/shared (ui, composables, utils …), imported as @/shared/…',
    dirs: {
      components: 'shared/ui',
      composables: 'shared/composables',
      hooks: 'shared/hooks',
      utils: 'shared/utils',
      lib: 'shared/lib',
      constants: 'shared/constants',
      types: 'shared/types',
      css: 'shared/styles',
    },
    alias: '@/',
  },
  'monorepo-ui': {
    description: 'a shared UI package (use --to packages/ui), imported as @workspace/ui/…',
    dirs: {},
    alias: '@workspace/ui/',
  },
};

export const DEFAULT_LAYOUT = 'standard';

export function resolveLayout(name = DEFAULT_LAYOUT) {
  const layout = LAYOUTS[name];
  if (!layout) throw new KitError(`Unknown layout "${name}". Layouts: ${Object.keys(LAYOUTS).join(', ')}.`);
  return { name, ...layout };
}

/** Where a registry path (`components/ui/x.vue`) lands, relative to src. */
export function placeFile(layout, file) {
  const slash = file.indexOf('/');
  const top = slash < 0 ? file : file.slice(0, slash);
  const to = layout.dirs[top];
  return to ? `${to}${slash < 0 ? '' : file.slice(slash)}` : file;
}

const SPECIFIER = /(from\s+|import\s*\(\s*|import\s+)(['"])((?:@\/|\.\.?\/)[^'"]*)\2/g;

/** Points the imports of an installed copy (`file` is its registry path) at the layout's folders. */
export function rewriteForLayout(text, layout, file) {
  if (!Object.keys(layout.dirs).length && layout.alias === '@/') return text;
  const placed = placeFile(layout, file);
  return text.replace(SPECIFIER, (whole, lead, quote, spec) => {
    if (spec.startsWith('@/')) return `${lead}${quote}${layout.alias}${placeFile(layout, spec.slice(2))}${quote}`;
    const target = posix.normalize(posix.join(posix.dirname(file), spec));
    if (target.startsWith('..')) return whole;
    const relative = posix.relative(posix.dirname(placed), placeFile(layout, target));
    return `${lead}${quote}${relative.startsWith('.') ? relative : `./${relative}`}${quote}`;
  });
}
