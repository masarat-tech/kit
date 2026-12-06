import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import rawConfig from '../kit.config.mjs';
import { resolveConfig } from '../lib/frameworks.mjs';

const config = resolveConfig(rawConfig, 'vue');

// Tailwind drops a colour class whose token does not exist, silently: the element just loses its
// colour. This fails instead, for every colour class in the components the kit ships.

// Read from the starter, the files the registry ships (what `kit build` would bundle).
const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(home, config.source);
const registry = JSON.parse(readFileSync(join(home, 'registry', 'vue.json'), 'utf8'));
const shipped = registry.items.flatMap((item) => item.files);
const read = (file) => readFileSync(join(source, file), 'utf8');

const css = shipped.filter((file) => file.startsWith('css/')).map(read).join('\n');
const tokens = new Set([...css.matchAll(/--color-([a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const PALETTE = /^(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d{2,3}$/;
const KEYWORDS = new Set(['white', 'black', 'transparent', 'current', 'inherit']);
// What follows these prefixes without being a colour: sizes, sides, styles, alignment...
const NOT_COLOUR =
  /^(xs|sm|md|lg|xl|\dxl|base|left|right|center|start|end|justify|none|solid|dashed|dotted|double|wrap|nowrap|ellipsis|clip|balance|pretty|cover|contain|auto|fixed|local|scroll|repeat|no-repeat|origin|opacity|x|y|t|b|l|r|s|e|inset|offset|collapse|separate|hidden|top|bottom|linecap|linejoin|width|value|gradient|linear|radial|conic|blend|size|position|attachment|\d.*|\[.*)/;
const COLOUR_CLASS =
  /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|fill|stroke|outline|divide|placeholder|from|to|via|caret|accent)-([a-z][a-z0-9-]*?)(?:\/\d+)?(?![\w-])/g;

test('every colour class in a shipped component names a token that exists', () => {
  assert.ok(tokens.has('bg-surface') && tokens.has('primary-500'), 'the token files were read');
  const unknown = [];
  for (const file of shipped.filter((f) => f.startsWith('components/') && /\.(vue|ts)$/.test(f))) {
    for (const [cls, colour] of read(file).matchAll(COLOUR_CLASS)) {
      if (NOT_COLOUR.test(colour) || tokens.has(colour) || PALETTE.test(colour) || KEYWORDS.has(colour)) continue;
      unknown.push(`${file}: ${cls}`);
    }
  }
  assert.deepEqual(unknown, []);
});
