import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { PassThrough } from 'node:stream';
import { createKitTools, handleMessage, serve } from '../lib/mcp.mjs';

const item = (name, extra = {}) => ({ name, type: 'component', description: `The ${name}.`, files: [`components/${name}.tsx`], dependencies: [], registryDependencies: [], barrels: [], ...extra });
const registries = {
  react: { items: [item('button', { dependencies: ['react'] }), item('form/input', { registryDependencies: ['button'] }), item('lib/api', { type: 'lib', appBound: true, appBoundReason: 'reads the env' })], core: { package: '@kit/core', items: [] } },
  vue: { items: [item('card')] },
};

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'kit-mcp-'));
  const write = (file, text) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  write('react/components/button.tsx', 'export const Button = () => null;\n');
  write('react/_project/.claude/rules/kit/forms.md', '# Kit forms\n\nUse Field.*\n');
  write('guides/theming.md', '# Theming\n\nTokens.\n');
  return { bundleOf: (framework) => join(root, framework), guidesDir: join(root, 'guides') };
}
const tools = (defaultFramework = 'react') => createKitTools({ registries, defaultFramework, ...fixture() });
const textOf = (result) => result.content[0].text;

test('list filters by type and query, and needs a framework when none is the default', () => {
  const t = tools();
  assert.match(textOf(t.call('kit_list_items', { query: 'input' })), /1 react item.*\n\n- form\/input/s);
  assert.match(textOf(t.call('kit_list_items', { type: 'lib' })), /lib\/api.*\*/);
  assert.match(textOf(t.call('kit_list_items', { framework: 'vue' })), /- card/);
  const none = tools(null).call('kit_list_items', {});
  assert.equal(none.isError, true);
});

test('get_item shows the needs and the source, and can leave the source out', () => {
  const t = tools();
  const full = textOf(t.call('kit_get_item', { name: 'form/input' }));
  assert.match(full, /Needs: button/);
  const own = textOf(t.call('kit_get_item', { name: 'button' }));
  assert.match(own, /export const Button/);
  assert.doesNotMatch(textOf(t.call('kit_get_item', { name: 'button', source: false })), /export const Button/);
  assert.equal(t.call('kit_get_item', { name: 'nope' }).isError, true);
});

test('plan_add lists the closure, the packages and the command', () => {
  const out = textOf(tools().call('kit_plan_add', { items: ['form/input'] }));
  assert.match(out, /copies 2 item\(s\): button, form\/input/);
  assert.match(out, /Packages: react/);
  assert.match(out, /kit add form\/input/);
});

test('guides and rules are listed and read', () => {
  const t = tools();
  const list = textOf(t.call('kit_list_guides', {}));
  assert.match(list, /theming: Theming/);
  assert.match(list, /rules\/forms: Kit forms/);
  assert.match(textOf(t.call('kit_get_guide', { name: 'rules/forms' })), /Use Field/);
  assert.equal(t.call('kit_get_guide', { name: 'missing' }).isError, true);
});

test('handleMessage answers initialize, tools/list and unknown methods, and ignores notifications', () => {
  const t = tools();
  const info = { name: 'k', version: '1' };
  assert.equal(handleMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }, t, info), null);
  const init = handleMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }, t, info);
  assert.equal(init.result.protocolVersion, '2024-11-05');
  assert.deepEqual(init.result.capabilities, { tools: {} });
  assert.equal(handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, t, info).result.tools.length, 5);
  assert.equal(handleMessage({ jsonrpc: '2.0', id: 3, method: 'nope' }, t, info).error.code, -32601);
});

test('serve reads lines, answers each and survives bad JSON', async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  let written = '';
  output.on('data', (chunk) => (written += chunk));
  const done = serve({ tools: tools(), serverInfo: { name: 'k', version: '1' }, input, output });
  input.write('{"jsonrpc":"2.0","id":1,"method":"ping"}\nnot json\n{"jsonrpc":"2.0","id":2,');
  input.end('"method":"ping"}');
  await done;
  const replies = written.trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(replies.map((r) => r.id), [1, null, 2]);
  assert.equal(replies[1].error.code, -32700);
});
