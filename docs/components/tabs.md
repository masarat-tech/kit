---
title: Tabs
---

# Tabs

A row of tabs that switches a value, or the current route.

<Example name="tabs/Demo" />

## Installation

<Install item="Tabs" />

## Usage

Each tab has a `name` (shown) and a `routeName` (its key).

```vue
<!-- Switch a value -->
<Tabs v-model="active" :tabs="tabs" />

<!-- Switch the route: each tab navigates to the route named routeName -->
<Tabs mode="route" :tabs="[{ name: 'Profile', routeName: 'settings.profile' }, { name: 'Security', routeName: 'settings.security' }]" />
```

In `route` mode the active tab follows the current route, so the back button and shared links work. In `state` mode (the default) `v-model` holds the active tab's `routeName`.

## API

<Props file="Tabs.vue" />
