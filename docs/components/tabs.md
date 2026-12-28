---
title: Tabs
---

# Tabs

A row of tabs that switches a value, or the current route.

<Example name="tabs/Demo" />

## Installation

<Install item="Tabs" />

<!--react-->
<Install item="RouteTabs" />
<!--/react-->

## Usage

<!--vue-->
Each tab has a `name` (shown) and a `routeName` (its key).

```vue
<!-- Switch a value -->
<Tabs v-model="active" :tabs="tabs" />

<!-- Switch the route: each tab navigates to the route named routeName -->
<Tabs mode="route" :tabs="[{ name: 'Profile', routeName: 'settings.profile' }, { name: 'Security', routeName: 'settings.security' }]" />
```

In `route` mode the active tab follows the current route, so the back button and shared links work. In `state` mode (the default) `v-model` holds the active tab's `routeName`.
<!--/vue-->
<!--react-->
Each tab has a `name` (shown) and a `value` (its key). `Tabs` knows no router, so it works in a Vite app and in Next.js alike.

```tsx
// Switch a value
<Tabs tabs={tabs} value={active} onValueChange={setActive} />

// Switch the route: each tab's value is its path (React Router)
<RouteTabs tabs={[{ name: 'Profile', value: '/settings/profile' }, { name: 'Security', value: '/settings/security' }]} />
```

`RouteTabs` is `Tabs` wired to React Router: the active tab follows the current path and a click navigates, so the back button and shared links work. Without React Router, pass the current path as `value` and navigate in `onValueChange`.
<!--/react-->

## API

<!--vue-->
<Props file="Tabs.vue" />
<!--/vue-->
<!--react-->
### Tabs

<Props item="Tabs" />

### RouteTabs

<Props item="RouteTabs" />
<!--/react-->
