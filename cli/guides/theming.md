# Theming and variants

Every piece is styled with Tailwind CSS v4 and a small set of design tokens. Change the tokens to restyle everything; change a component's file to restyle one piece.

## Tokens

`kit add css/index` copies the tokens into `src/css/`:

| File | What it holds |
| --- | --- |
| `colors.css` | the palette: `primary`, `neutral`, `success`, `danger`, `warning`, `info` (and `gray`, `blue`, `green`, `red`, `yellow`) scales |
| `token.css` | semantic colours used by the components: `--color-bg-*`, `--color-text-*`, `--color-border-*` |
| `typography.css` | the type scale |
| `utilities.css` | small utilities the components use (`container`, `hide-scrollbar`) |
| `index.css` | the entry: Tailwind, the fonts, and the files above |

Components only use the semantic tokens (`bg-bg-primary-default`, `text-text-caption`...). To change the brand colour, change the `primary` scale in `colors.css`; every button, link and focus ring follows.

Each semantic token has a light and a dark value:

```css
--color-bg-default: light-dark(var(--color-neutral-100), var(--color-neutral-900));
```

Add your own the same way, and never write raw colours in a component.

## Dark mode

The page follows the device setting. To let users choose, set `data-theme="light"` or `data-theme="dark"` on `<html>`, or use `useDarkTheme` (`kit add composables/useDarkTheme` in Vue, `kit add hooks/useDarkTheme` in React):

```ts
const { isDark, toggleDark } = useDarkTheme();
```

## Right-to-left

Components use logical classes (`ms-*`, `pe-*`, `text-start`...), never `ml-*` or `text-left`, so they mirror when `<html dir="rtl">`. Keep to logical classes in your own code.

## Variants

Components with variants describe them in one place with [class-variance-authority](https://cva.style). The button's are in `src/components/ui/button/index.ts`:

```ts
export const buttonVariants = cva('inline-flex items-center …', {
  variants: {
    variant: { default: '…', danger: '…', success: '…', warning: '…' },
    kind: { fill: '…', outline: '…', ghost: '…', link: '…' },
    size: { default: '…', sm: '…', lg: '…', icon: '…' },
  },
  defaultVariants: { variant: 'default', kind: 'fill', size: 'default' },
});
```

To add a variant, add a key. The prop's type follows, so `<Button variant="info">` type-checks at once. [See the button page](/components/button#add-a-variant).

## Changing a component

The files are yours: edit them. When the kit later changes the same file, `kit update` keeps your version and `kit diff` shows the kit's change for you to merge. See [Updating](/docs/updating).
