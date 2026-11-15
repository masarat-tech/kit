# Validation messages

`lib/yup` adds project-wide yup helpers (phone, password, media schemas) and the messages they show.

```ts
import { setupYupLocale } from '@/lib/yup';
setupYupLocale();   // English defaults
```

## Use your own translations

Pass a translate function. This one asks vue-i18n first and falls back to the kit's English text:

```ts
import { setupYupLocale, createYupTranslator, defaultYupMessages } from '@/lib/yup';

const english = createYupTranslator(defaultYupMessages);
setupYupLocale((key, values) =>
  i18n.global.te(key) ? i18n.global.t(key, values ?? {}) : english(key, values)
);
```

Keys are namespaced (`yup.mixed.required`, `yup.methods.password`, ...). The defaults object lists them all, so you can copy it into your locale files.

## Schemas

`requiredMediaSchema` and `optionalMediaSchema` validate a media field value. They look only at `file`, `mediaId`, `initialUrl` and `wasRemoved`.
