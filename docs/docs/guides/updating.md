# Update and prune

## See what changed

```sh
kit add ui/button --to . --dry-run
```

Lists new files and files that differ from the source, without writing.

## Update

```sh
kit add ui/button --to .
```

- Identical files are left alone.
- Files you changed are **skipped** and listed. Your edits win.
- `--overwrite` replaces the skipped files with the kit's version. Commit first.

## Remove files the kit stopped shipping

`kit add` records what it installed in `kit.lock.json` (a hash per file). When a later kit version drops a file, `add` lists it. Then:

```sh
kit prune --to . --dry-run
kit prune --to .
```

`prune` removes the obsolete files you have **not** edited, keeps the ones you changed (and says so), forgets files you already deleted, and removes empty folders.

Files installed before the lockfile existed are not tracked: run `kit add` once to create it.

## Core package

Update `@masarat-tech/kit-core` with your package manager like any dependency.
