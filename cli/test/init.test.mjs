import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { initProject } from '../lib/init.mjs';

const VITE = `import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
})
`;
const TSCONFIG = `{
  "extends": "@vue/tsconfig/tsconfig.dom.json",
  "compilerOptions": {
    /* Linting */
    "strict": true
  },
  "include": ["src/**/*.vue"]
}
`;

const project = (files = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'kit-init-'));
  const all = { 'package.json': '{}', 'vite.config.ts': VITE, 'tsconfig.app.json': TSCONFIG, 'src/main.ts': "import { createApp } from 'vue'\nimport App from './App.vue'\n", 'src/css/index.css': '', ...files };
  for (const [file, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return root;
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');
const statuses = (root) => initProject({ targetRoot: root }).map((step) => step.status);

test('init: patches the Vite scaffold, tsconfig and entry file, then reports done', () => {
  const root = project();
  assert.deepEqual(statuses(root), ['patched', 'patched', 'patched']);

  const vite = read(root, 'vite.config.ts');
  assert.match(vite, /import tailwindcss from '@tailwindcss\/vite'\n/);
  assert.match(vite, /import \{ fileURLToPath, URL \} from 'node:url'\n/);
  assert.match(vite, /plugins: \[vue\(\), tailwindcss\(\)\],\n  resolve: \{ alias: \{ '@': fileURLToPath\(new URL\('\.\/src', import\.meta\.url\)\) \} \},?\n/);
  assert.doesNotMatch(vite, /;\s*$/m);

  assert.match(read(root, 'tsconfig.app.json'), /"compilerOptions": \{\n    "paths": \{ "@\/\*": \["\.\/src\/\*"\] \},\n    \/\* Linting \*\//);
  assert.match(read(root, 'src/main.ts'), /import App from '\.\/App\.vue'\nimport '\.\/css\/index\.css'\n/);

  const before = ['vite.config.ts', 'tsconfig.app.json', 'src/main.ts'].map((f) => read(root, f));
  assert.deepEqual(statuses(root), ['done', 'done', 'done']);
  assert.deepEqual(['vite.config.ts', 'tsconfig.app.json', 'src/main.ts'].map((f) => read(root, f)), before);
});

test('init: follows the semicolon style and the line endings of the project', () => {
  const root = project({
    'vite.config.ts': VITE.replace(/'\n/g, "';\n").replace(/\n/g, '\r\n'),
    'src/main.ts': "import { createApp } from 'vue';\r\nimport App from './App.vue';\r\n",
  });
  initProject({ targetRoot: root });

  const vite = read(root, 'vite.config.ts');
  assert.match(vite, /import tailwindcss from '@tailwindcss\/vite';\r\n/);
  assert.equal(vite.replace(/\r\n/g, '').includes('\n'), false);
  assert.match(read(root, 'src/main.ts'), /import '\.\/css\/index\.css';\r\n/);
});

test('init: keeps a Tailwind plugin or alias the project already has', () => {
  const root = project({
    'vite.config.ts': `import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { '@': '/src' } },
})
`,
  });

  assert.equal(initProject({ targetRoot: root })[0].status, 'done');
  assert.match(read(root, 'vite.config.ts'), /alias: \{ '@': '\/src' \}/);
});

test('init: adds only what is missing, and handles a plugins list that is not the last property', () => {
  const root = project({
    'vite.config.ts': `import { defineConfig } from 'vite'
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: { port: 1 },
})
`,
  });
  initProject({ targetRoot: root });

  const vite = read(root, 'vite.config.ts');
  assert.match(vite, /resolve: \{ alias[^\n]*\},\n  server: \{ port: 1 \},/);
  assert.equal((vite.match(/tailwindcss\(\)/g) ?? []).length, 1);
});

test('init: gives the snippet instead of patching a shape it does not know', () => {
  const root = project({
    'vite.config.ts': 'export default () => ({ plugins: makePlugins() })\n',
    'tsconfig.app.json': '{ "compilerOptions": { "paths": { "~/*": ["./src/*"] } } }\n',
    'src/main.ts': null,
  });
  const before = read(root, 'vite.config.ts');
  const steps = initProject({ targetRoot: root });

  assert.deepEqual(steps.map((s) => s.status), ['manual', 'manual', 'manual']);
  assert.ok(steps.every((s) => s.snippet));
  assert.equal(read(root, 'vite.config.ts'), before);
});

test('init: asks for the styles first, and warns about the template stylesheet', () => {
  const noCss = project({ 'src/css/index.css': null });
  assert.match(initProject({ targetRoot: noCss })[2].note, /kit add css\/index/);

  const root = project({ 'src/main.ts': "import { createApp } from 'vue'\nimport './style.css'\n" });
  const step = initProject({ targetRoot: root })[2];
  assert.equal(step.status, 'patched');
  assert.match(step.note, /style\.css/);
});

test('init: does not guess when resolve exists without an alias', () => {
  const root = project({
    'vite.config.ts': "import { defineConfig } from 'vite'\nexport default defineConfig({\n  plugins: [vue()],\n  resolve: { dedupe: ['vue'] },\n})\n",
  });
  const before = read(root, 'vite.config.ts');
  const [vite] = initProject({ targetRoot: root });

  assert.equal(vite.status, 'manual');
  assert.equal(read(root, 'vite.config.ts'), before);
});
