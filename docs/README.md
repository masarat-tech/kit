# Kit documentation

The Starter Kit website (VitePress). Hand-written pages are in `docs/`; `docs/reference/generated/` is produced from `../cli/registry.json` by `pnpm generate`.

```sh
pnpm install
pnpm dev      # generate + dev server
pnpm build    # generate + static build in docs/.vitepress/dist
```

After changing the kit, run `kit build` in `kit/cli` first so the generated pages are current.
