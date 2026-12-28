# Removing

```sh
pnpm dlx @masarat-tech/kit remove form/textarea
```

```txt
Deleted 3 file(s) of form/textarea:
  - src/components/form/textarea/TextAreaWithMedia.[Vue: vue | React: tsx]
  - src/components/form/textarea/Textarea.[Vue: vue | React: tsx]
  - src/components/form/textarea/types.ts

Removed from the Field registry: Textarea, TextareaWithMedia

Nothing else needs these now: form/file-upload, tooltip, ui/textarea. Remove them too with kit remove form/file-upload tooltip ui/textarea
```

What `remove` does:

- Deletes the piece's files you did not edit, and folders left empty.
- Removes its export lines from `src/components/index.ts` and its entries from the `Field` object.
- **Keeps files you edited** and lists them; they are yours now, delete them by hand if you do not need them.
- Lists the pieces it brought that nothing needs any more. It does not remove them on its own: you may use them directly.
- Lists npm packages no kit piece uses any more. It does not uninstall them: your own code may use them.

## A piece another piece needs

```sh
pnpm dlx @masarat-tech/kit remove form/shared
```

```txt
kit: Still needed:
  form/shared is used by form/file-upload, form/input-text
Remove those too, in the same command, or keep it.
```

Nothing is deleted. Remove the pieces together, or keep it.

Use `--dry-run` to see what would be deleted first. Your own imports of a removed piece will fail to compile: `pnpm build` (or your type-check) shows where.
