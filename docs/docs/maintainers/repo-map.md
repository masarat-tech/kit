# Repository map

Everything lives in one folder, `starters/`. This is what each folder is, and whether you should ever touch it.

## The kit (`kit/`)

| Folder | What it is | Edit by hand? |
| --- | --- | --- |
| `kit/cli/` | The CLI (`kit`), `kit.config.mjs` and `registry.json`. Zero dependencies, plain Node | Yes (CLI code and config); never `registry.json` |
| `kit/core/` | The framework-free npm package `@masarat-tech/kit-core`, **generated** from the starter | No: run `kit core --out ../core` from `kit/cli` |
| `kit/docs/` | This website | Yes |
| `kit/demos/app/` | Demo project shaped like the starter, built by `kit/cli/scripts/demo-setup.sh` | Only the hand-written files the script copies |
| `kit/demos/second/` | Demo project that is nothing like the starter (ofetch, Django REST style) | Same |
| `kit/planning/` | The phase reports and decision documents written while building the kit. History, not instructions (they use the folder names of their time) | No |

## The source of truth

| Folder | What it is |
| --- | --- |
| `vue-starter-project/` | A full Vue app. **Shared code is written here**, then extracted by the kit. This is where you work |

## Notes

| File | What it is |
| --- | --- |
| `SYNC-STARTER-CHANGES.md` | How to propagate starter changes to the sibling starters (not part of the kit) |
| `claude-setup/` | Notes about Claude Code configuration |

## Other starters (not synced to the kit yet)

| Folder | Architecture |
| --- | --- |
| `vue-domain-driven-starter-project/` | Domain-driven SPA |
| `vue-monorepo-starter-project/` | Turborepo |
| `nuxt-starter-project/` | Nuxt 3 SSR |

## The flow

```
vue-starter-project/src  ──kit build──▶  kit/cli/registry.json
        │                                     │
        │                                     ├─ kit add ─▶ copies into a project
        └──────kit core──▶ kit/core/ ─────────┴─ npm package
```

You change the starter, run `kit build`, and everything else follows from it.
