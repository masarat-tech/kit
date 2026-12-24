---
title: Environment variables
---

# Environment variables

Checks your environment variables with a yup schema when the app starts, and gives you a typed object. A missing or wrong variable stops the app with a clear list, instead of failing later with `undefined`.

## Installation

<Install item="utils/defineEnv" />

## Usage

```ts
// src/config/env.ts
import * as yup from 'yup';
import { defineEnv } from '@masarat-tech/kit-core/utils/defineEnv';

const env = defineEnv(
  yup.object({
    VITE_API_BASE_URL: yup.string().url().required(),
    VITE_APP_ENV: yup.string().oneOf(['development', 'staging', 'production']).default('development'),
    VITE_ENABLE_DEVTOOLS: yup.boolean().default(false),
  }),
  import.meta.env
);

export const config = {
  apiBaseUrl: env.VITE_API_BASE_URL, // string, checked
  isProduction: env.VITE_APP_ENV === 'production',
};
```

With a bad `.env`, the console shows every problem at once:

```
❌ Invalid or missing Environment Variables:
   - VITE_API_BASE_URL: VITE_API_BASE_URL is a required field
```

Variables the schema does not name are dropped. Everything `VITE_*` ships to the browser: never put a secret in one.
