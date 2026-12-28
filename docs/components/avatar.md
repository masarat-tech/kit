---
title: Avatar
---

# Avatar

A round picture of a person or organisation, with a fallback while it loads or when it is missing. Two pieces: the `ui/avatar` parts, and `EntityAvatar`, a ready one for a name and an optional logo.

<Example name="avatar/Demo" />

## Installation

<Install item="ui/avatar" />

<Install item="EntityAvatar" />

## Usage

<!--vue-->
```vue
<Avatar>
  <AvatarImage :src="user.photoUrl" :alt="user.name" />
  <AvatarFallback>{{ formatInitials(user.name) }}</AvatarFallback>
</Avatar>

<EntityAvatar :name="company.name" :logo="company.logoUrl" size="lg" />
```
<!--/vue-->
<!--react-->
```tsx
<Avatar>
  <AvatarImage src={user.photoUrl} alt={user.name} />
  <AvatarFallback>{formatInitials(user.name)}</AvatarFallback>
</Avatar>

<EntityAvatar name={company.name} logo={company.logoUrl} size="lg" />
```
<!--/react-->

`AvatarFallback` shows until the image loads, and stays when it fails. `EntityAvatar` shows the logo, or the first two letters of the name when there is none; `size` is `sm`, `md` or `lg`.

## API

### EntityAvatar

<!--vue-->
<Props file="EntityAvatar.vue" />
<!--/vue-->
<!--react-->
<Props item="EntityAvatar" />
<!--/react-->
