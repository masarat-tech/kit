# Files the kit creates

In your project after `kit add` and `kit init`:

| File | What it is | Edit it? |
| --- | --- | --- |
| `src/components/**`, `src/composables/**`, `src/lib/**`, `src/utils/**` | Copies of kit items | Yes |
| `src/css/**` | Design tokens and theme | Yes, to rebrand |
| `src/components/index.ts` | Barrel exporting installed components; the kit only appends | Yes |
| `src/components/form/index.ts` | The `Field.*` registry with installed fields; merged per install | Yes, your lines are kept |
| `kit.lock.json` | A hash per installed file, used by `kit prune` | No. Commit it |
| `vite.config.ts`, `tsconfig.app.json`, `src/main.ts` | Patched once by `kit init` | Yes |

Nothing is written outside the project, and nothing is installed or deleted without you running a command.
