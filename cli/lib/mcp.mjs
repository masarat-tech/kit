// `kit mcp`: a Model Context Protocol server over stdio, so an AI assistant can look up the kit
// (items, their source, the guides, the agent rules) instead of guessing. Read-only: it never
// writes to a project. No dependency: MCP over stdio is newline-delimited JSON-RPC 2.0.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { resolveClosure } from './install.mjs';
import { FRAMEWORKS } from './frameworks.mjs';

const PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const SOURCE_LIMIT = 60_000;

const frameworkProp = { type: 'string', enum: FRAMEWORKS, description: 'Which kit: "vue" or "react". Omit it when the project says (the server runs in the project folder).' };

const TOOLS = [
  {
    name: 'kit_list_items',
    description: 'List the kit items (components, composables/hooks, libs, utils) with what each is for. Use it before writing a component, hook or helper yourself: the kit may already have it.',
    inputSchema: { type: 'object', properties: { framework: frameworkProp, type: { type: 'string', description: 'component, composable, hook, lib, util, tokens, constants, types...' }, query: { type: 'string', description: 'Only items whose name or description contains this text.' } } },
  },
  {
    name: 'kit_get_item',
    description: 'One kit item: what it is for, its files, the npm packages and other items it needs, and (by default) its source code, so you can use it correctly.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'The item name, e.g. "form/input-text" or "data-table".' }, framework: frameworkProp, source: { type: 'boolean', description: 'Include the source of its files (default true).' } }, required: ['name'] },
  },
  {
    name: 'kit_plan_add',
    description: 'What "kit add" would bring for these items: every item and npm package, and the command to run. Does not change the project.',
    inputSchema: { type: 'object', properties: { items: { type: 'array', items: { type: 'string' } }, framework: frameworkProp }, required: ['items'] },
  },
  {
    name: 'kit_list_guides',
    description: 'The kit guides (installation, adding, theming, agents, CLI...) and the agent rules that tell how to use the kit pieces.',
    inputSchema: { type: 'object', properties: { framework: frameworkProp } },
  },
  {
    name: 'kit_get_guide',
    description: 'The text of one guide or agent rule from kit_list_guides.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'A guide name ("theming") or a rule ("rules/forms").' }, framework: frameworkProp }, required: ['name'] },
  },
];

const text = (value) => ({ content: [{ type: 'text', text: value }] });
const fail = (message) => ({ isError: true, content: [{ type: 'text', text: message }] });

/** Cuts a long source, saying so, so one call cannot flood the assistant's context. */
const clip = (source) => (source.length > SOURCE_LIMIT ? `${source.slice(0, SOURCE_LIMIT)}\n... (cut: ${source.length - SOURCE_LIMIT} more characters)` : source);

/**
 * What the tools read. `registries` is `{ vue, react }` (parsed registry JSON), `bundleOf(framework)`
 * the folder of copied files, `guidesDir` the folder of guide markdown, `defaultFramework` the
 * framework of the folder the server runs in (or null).
 */
export function createKitTools({ registries, bundleOf, guidesDir, defaultFramework }) {
  const pick = (args) => {
    const framework = args.framework ?? defaultFramework;
    if (!framework) throw new Error(`Say which kit: framework "${FRAMEWORKS.join('" or "')}".`);
    if (!registries[framework]) throw new Error(`Unknown framework "${framework}". Pick from: ${FRAMEWORKS.join(', ')}`);
    return { framework, registry: registries[framework] };
  };

  const rulesOf = (framework) => {
    const dir = join(bundleOf(framework), '_project', '.claude', 'rules', 'kit');
    return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ name: `rules/${f.slice(0, -3)}`, file: join(dir, f) })) : [];
  };
  const guidesOf = () => (existsSync(guidesDir) ? readdirSync(guidesDir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ name: f.slice(0, -3), file: join(guidesDir, f) })) : []);
  const firstLine = (file) => (readFileSync(file, 'utf8').split('\n').find((line) => line.startsWith('# ')) ?? '').replace(/^#\s*/, '');

  const handlers = {
    kit_list_items(args) {
      const { framework, registry } = pick(args);
      const query = args.query?.toLowerCase();
      const items = registry.items.filter((i) => (!args.type || i.type === args.type) && (!query || `${i.name} ${i.description ?? ''}`.toLowerCase().includes(query)));
      if (!items.length) return text(`No ${framework} items match. Types: ${[...new Set(registry.items.map((i) => i.type))].sort().join(', ')}`);
      const lines = items.map((i) => `- ${i.name} (${i.type})${i.appBound ? ' *' : ''}: ${i.description ?? ''}`);
      return text(`${items.length} ${framework} item(s). * = edit it for your own backend. Details: kit_get_item.\n\n${lines.join('\n')}`);
    },

    kit_get_item(args) {
      const { framework, registry } = pick(args);
      const closure = resolveClosure(registry, [args.name]);
      const item = closure.at(-1);
      const others = closure.slice(0, -1).map((i) => i.name);
      const out = [`${item.name} (${item.type}, ${framework})`, item.description ?? ''];
      if (item.appBound) out.push(`Edit for your backend: ${item.appBoundReason}`);
      if (registry.core?.items.includes(item.name)) out.push(`Also in ${registry.core.package}: it is never copied: import it from there.`);
      out.push(`Files: ${item.files.join(', ')}`);
      if (item.dependencies.length) out.push(`Packages: ${item.dependencies.join(', ')}`);
      out.push(others.length ? `Needs: ${others.join(', ')}` : 'Needs no other item.');
      if (args.source !== false) {
        for (const file of item.files) {
          const path = join(bundleOf(framework), file);
          if (existsSync(path)) out.push(`\n--- ${file}\n${clip(readFileSync(path, 'utf8'))}`);
        }
      }
      return text(out.join('\n'));
    },

    kit_plan_add(args) {
      const { framework, registry } = pick(args);
      if (!args.items?.length) throw new Error('Name at least one item.');
      const closure = resolveClosure(registry, args.items);
      const packages = [...new Set(closure.flatMap((i) => i.dependencies))].sort();
      const core = new Set(registry.core?.items ?? []);
      return text(
        [
          `Adding ${args.items.join(', ')} (${framework}) copies ${closure.length} item(s): ${closure.map((i) => i.name).join(', ')}`,
          `Packages: ${packages.join(', ') || 'none'}`,
          ...closure.filter((i) => i.appBound).map((i) => `Edit for your backend: ${i.name} (${i.appBoundReason})`),
          ...(closure.some((i) => core.has(i.name)) ? [`Some come from ${registry.core.package} and "kit add" installs it with the project's packages.`] : []),
          `Run in the project: npx @masarat-tech/kit add ${args.items.join(' ')}`,
        ].join('\n')
      );
    },

    kit_list_guides(args) {
      const { framework } = pick(args);
      const guides = guidesOf().map((g) => `- ${g.name}: ${firstLine(g.file)}`);
      const rules = rulesOf(framework).map((r) => `- ${r.name}: ${firstLine(r.file)}`);
      return text(`Guides:\n${guides.join('\n') || '(none)'}\n\nAgent rules (${framework}):\n${rules.join('\n') || '(none)'}`);
    },

    kit_get_guide(args) {
      const { framework } = pick(args);
      const found = [...guidesOf(), ...rulesOf(framework)].find((entry) => entry.name === args.name);
      if (!found) throw new Error(`No guide "${args.name}". Names: ${[...guidesOf(), ...rulesOf(framework)].map((e) => e.name).join(', ')}`);
      return text(clip(readFileSync(found.file, 'utf8')));
    },
  };

  return {
    list: () => TOOLS,
    call(name, args = {}) {
      if (!handlers[name]) return fail(`Unknown tool "${name}".`);
      try {
        return handlers[name](args);
      } catch (error) {
        return fail(error.message);
      }
    },
  };
}

/** One JSON-RPC message in, the response out (null for a notification). */
export function handleMessage(message, tools, serverInfo) {
  const { id, method, params } = message;
  const reply = (result) => ({ jsonrpc: '2.0', id, result });
  const error = (code, text) => ({ jsonrpc: '2.0', id, error: { code, message: text } });
  if (id === undefined) return null; // a notification (initialized, cancelled...): no answer

  switch (method) {
    case 'initialize': {
      const asked = params?.protocolVersion;
      return reply({
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo,
        instructions: 'The Masarat kit: shared components, hooks and helpers. Before writing a component, hook or helper, search it with kit_list_items; read kit_get_item to use it correctly; kit_get_guide has the rules (forms, tables, styling...).',
      });
    }
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: tools.list() });
    case 'tools/call':
      return reply(tools.call(params?.name, params?.arguments));
    default:
      return error(-32601, `Method not found: ${method}`);
  }
}

/** Reads newline-delimited JSON-RPC from `input`, writes the answers to `output`. Resolves when input ends. */
export function serve({ tools, serverInfo, input, output }) {
  return new Promise((resolve) => {
    let buffer = '';
    const send = (message) => output.write(`${JSON.stringify(message)}\n`);
    const onLine = (line) => {
      if (!line.trim()) return;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      }
      const response = handleMessage(message, tools, serverInfo);
      if (response) send(response);
    };
    input.setEncoding('utf8');
    input.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      lines.forEach(onLine);
    });
    input.on('end', () => {
      onLine(buffer);
      resolve();
    });
  });
}
