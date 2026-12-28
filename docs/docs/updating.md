# Updating

When a new kit version comes out, bring the pieces you installed up to date in two steps: look, then update.

## 1. See what changed

```sh
pnpm dlx @masarat-tech/kit@latest diff
```

```txt
Changed in the kit (kit update replaces them):
  ui/button: src/components/ui/button/Button.[[vue:vue|react:tsx]]

You edited (kit update keeps them; see kit diff <item>):
  ui/button: src/components/ui/button/index.ts
```

Two kinds of files:

- **Changed in the kit:** you never edited these. `update` replaces them.
- **You edited:** you changed these (here, a `brand` variant in the button's `index.ts`). `update` never touches them.

To see the actual changes of one piece:

```sh
pnpm dlx @masarat-tech/kit@latest diff ui/button
```

```diff
--- src/components/ui/button/Button.[[vue:vue|react:tsx]] (yours)
+++ src/components/ui/button/Button.[[vue:vue|react:tsx]] (kit)
@@ -60,7 +60,7 @@
<!--vue-->
     <Icon
       v-if="loading"
       :test-id="`${testIdPrefix}-loading-icon`"
-      icon="hugeicons--loading-03"
+      icon="hugeicons--loading-01"
       class="animate-spin"
     />
     <Icon
<!--/vue-->
<!--react-->
     {loading && (
       <Icon
         testId={`${testIdPrefix}-loading-icon`}
-        icon="hugeicons--loading-03"
+        icon="hugeicons--loading-01"
         className="animate-spin"
       />
     )}
<!--/react-->

--- src/components/ui/button/index.ts (yours, edited)
+++ src/components/ui/button/index.ts (kit)
@@ -17,7 +17,7 @@
         ghost: 'hover:bg-bg-hovered text-text-default',
         link: 'text-text-primary underline-offset-4 hover:underline',
-        brand: 'bg-bg-primary-default text-text-base rounded-full',
+        info: 'bg-bg-info-default text-text-base hover:bg-bg-info-default/90',
       },
```

Lines with `-` are in your file, lines with `+` in the kit's.

::: warning Breaking in kit 0.6
- **Button:** `variant` is now only the colour (`default`, `danger`, `success`, `warning`) and the new `kind` is the shape (`fill`, `outline`, `ghost`, `link`). The `outline` prop and the `ghost` / `link` variants are gone: `<Button outline>` becomes `<Button kind="outline">` and `variant="ghost"` becomes `kind="ghost"`. `kit update` keeps a `Button` you edited; merge it by hand with `kit diff ui/button`.
- **kit-core:** its items are never copied any more. Install the package (`pnpm add @masarat-tech/kit-core`); `kit add` rewrites the imports to it. Old copies in `src/` can be deleted.
:::

## 2. Update

```sh
pnpm dlx @masarat-tech/kit@latest update
```

```txt
3 installed item(s).

Updated 1 file(s):
  ~ src/components/ui/button/Button.[[vue:vue|react:tsx]]

Kept 1 file(s) you edited. See what the kit changed with kit diff <item>, and merge it by hand:
  ! src/components/ui/button/index.ts
```

The result:

- `Button.[[vue:vue|react:tsx]]` is the kit's new version (the new loading icon).
- `index.ts` is still yours, with your `brand` variant. The kit's new `info` variant is not in it: if you want it, copy that line from the diff into your file.
- Files the new version adds to your pieces are added; files it no longer ships are deleted if you did not edit them.
- New packages a piece needs are installed.
- The lint config and the agent rules the kit wrote are refreshed the same way: replaced if untouched, kept if you edited them.

Use `kit update --dry-run` first to see the same report without changing anything.

## Using the kit as a dev dependency

If you installed it with `pnpm add -D @masarat-tech/kit`, update the package first, then run it:

```sh
pnpm up @masarat-tech/kit --latest
pnpm exec kit diff
pnpm exec kit update
```

## Why your edits are safe

`kit.lock.json` holds a fingerprint of each file as the kit wrote it. If your file still has that fingerprint, you did not change it, and replacing it loses nothing. If it does not, it is yours, and the kit only reports it. Keep `kit.lock.json` committed.
