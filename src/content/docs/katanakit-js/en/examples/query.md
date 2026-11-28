---
title: Query examples
description: The same TanStack Query cache driven through six framework adapters.
group: 'Examples'
order: 7020
---

# Query examples

Framework-free and per-framework examples for the query layer. The engine is
**TanStack Query Core** (bundled with `katanakit-js`), so every example uses the
same cache, retries, stale-while-revalidate and invalidation — only the
reactivity bridge changes.

| Adapter | Entry point                     | Reactivity                                      |
| ------- | ------------------------------- | ----------------------------------------------- |
| Vanilla | `katanakit-js/adapters/vanilla` | You own the loop (`observer.subscribe`)         |
| React   | `katanakit-js/adapters/react`   | `useSyncExternalStore` (third-party React hook) |
| Vue     | `katanakit-js/adapters/vue`     | `shallowReactive` object                        |
| Solid   | `katanakit-js/adapters/solid`   | Fine-grained store                              |
| Svelte  | `katanakit-js/adapters/svelte`  | `Readable` store (`$query`)                     |
| Angular | `katanakit-js/adapters/angular` | One signal per field                            |

Every snippet is self-contained. Register the API once at app bootstrap, then
import the adapter for the framework you use.

<details>
<summary>Example: register the API once</summary>

```ts
import { defineApiConfig, onGet } from 'katanakit-js';

defineApiConfig({
  pokeapi: {
    baseUri: 'https://pokeapi.co/api/v2',
    endpoints: { pokemonById: '/pokemon/:id/' },
  },
});

interface Pokemon {
  id: number;
  name: string;
}

// Safe Result — never throws for an expected failure.
const result = await onGet<Pokemon>('pokeapi', 'pokemonById', { params: { id: 25 } });
```

</details>

## The helpers

The core helpers (`onQueryClient`, `onInitQueryClient`, `onCreateQueryClient`,
`onSafeQueryFn`) are exported from the main barrel and re-exported by every
adapter. The framework binding (`onQuery`, `onMutation`) lives on the adapter
subpath, so `import { onQuery, onQueryClient, onSafeQueryFn } from
"katanakit-js/adapters/react"` is a complete, independent entry point.

### `onQuery` / `onMutation`

The framework binding. Returns TanStack's native result object:

- **Query** — `data`, `error`, `isPending`, `isFetching`, `isSuccess`, `isError`, `isStale`, `status`, `fetchStatus`, `refetch`.
- **Mutation** — `data`, `error`, `variables`, `isPending`, `isSuccess`, `isError`, `isIdle`, `status`, `mutate`, `reset`.

`isPending` means "no data yet"; `isFetching` means "a request is in flight"
(including background refetches). Use them separately — that is what makes
stale-while-revalidate not blank your UI.

### `onSafeQueryFn(fn)`

Bridges KatanaKit's **Safe Result** into TanStack's throw-on-error `queryFn`.

KatanaKit's `onGet` / `onFetch` never throw — they return `{ data, error, ok }`.
TanStack expects `queryFn` to resolve with data and **throw** on failure, so it
can retry and expose `error`. This adapter does the conversion and forwards
TanStack's `AbortSignal` so cancellation works.

<details>
<summary>Example: Safe Result bridge</summary>

```ts
import { onFetch, onGet } from 'katanakit-js';
import { onSafeQueryFn } from 'katanakit-js/adapters/react';

// Simple: unwrap the Safe Result.
queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id } }));

// With cancellation: forward TanStack's signal into the request.
queryFn: onSafeQueryFn(({ signal }) =>
  onFetch('pokeapi', 'pokemonById', { method: 'GET', params: { id }, signal }),
);
```

</details>

### `onQueryClient()`

Returns the **shared `QueryClient` singleton** — the cache every adapter uses by
default. Reach for it to invalidate, prefetch, read or write cache entries.

<details>
<summary>Example: cache operations</summary>

```ts
import { onQueryClient } from 'katanakit-js';

const qc = onQueryClient();
await qc.invalidateQueries({ queryKey: ['pokemon'] });
await qc.prefetchQuery({ queryKey: ['pokemon', 25], queryFn });
qc.setQueryData(['pokemon', 25], { id: 25, name: 'pikachu' });
```

</details>

It is a **browser** default. On the server a process-global cache would leak
data across requests — use `onCreateQueryClient()` there instead.

### `onInitQueryClient(config)`

Configures the shared singleton **once** (default options for every query) and
clears the previous client's caches before replacing it.

<details>
<summary>Example: shared defaults</summary>

```ts
import { onInitQueryClient } from 'katanakit-js';

onInitQueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 2, refetchOnWindowFocus: true },
    mutations: { retry: 0 },
  },
});
```

</details>

Call it at app bootstrap. Do **not** call it per request on the server — it is a
global mutation and concurrent requests would race.

### `onCreateQueryClient(config?)`

Creates a **fresh, isolated `QueryClient`**. Use it for SSR (one client per
request), tests (no cache bleeding) or an isolated widget/tenant subtree.

<details>
<summary>Example: isolated client</summary>

```ts
import { onCreateQueryClient } from 'katanakit-js';
import { onQuery } from 'katanakit-js/adapters/react';

const client = onCreateQueryClient();
onQuery({ queryKey, queryFn }, client);
```

</details>

Pass it as the last argument to any adapter.

## Per-framework bindings

### Vanilla (no framework)

`katanakit-js/adapters/vanilla` returns the raw `QueryObserver` /
`MutationObserver`. The framework adapters are exactly this plus a reactivity
bridge — here you are the bridge (DOM, canvas, CLI, worker…).

<details>
<summary>Example: vanilla observer</summary>

```ts
import { onGet } from 'katanakit-js';
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/vanilla';

const observer = onQuery({
  queryKey: ['pokemon', 25],
  queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id: 25 } })),
});

const render = () => {
  const { data, isPending, isError, error, isFetching } = observer.getCurrentResult();
  // Paint the current state wherever you want.
};

const unsubscribe = observer.subscribe(render);
render();
```

</details>

### React

`onQuery` and `onMutation` are hooks backed by `useSyncExternalStore`
(third-party React API). Return values are TanStack's native result objects.

<details>
<summary>Example: React query and mutation</summary>

```tsx
import { defineApiConfig, onGet, onPost } from 'katanakit-js';
import { onMutation, onQuery, onQueryClient, onSafeQueryFn } from 'katanakit-js/adapters/react';

defineApiConfig({
  pokeapi: {
    baseUri: 'https://pokeapi.co/api/v2',
    endpoints: { pokemonById: '/pokemon/:id/' },
  },
  myApi: {
    baseUri: 'https://api.example.com',
    endpoints: { createPokemon: '/pokemon' },
  },
});

function PokemonCard({ id }: { id: number }) {
  const { data, isPending, isFetching, isError, error, refetch } = onQuery({
    queryKey: ['pokemon', id],
    queryFn: onSafeQueryFn(() =>
      onGet<{ name: string }>('pokeapi', 'pokemonById', { params: { id } }),
    ),
    staleTime: 60_000,
  });

  if (isPending) return <p>Loading…</p>;
  if (isError) return <p role="alert">{error.message}</p>;

  return (
    <article>
      <h2>{data?.name}</h2>
      {isFetching && <small>refreshing…</small>}
      <button onClick={() => void refetch()}>Refresh</button>
    </article>
  );
}

function CreatePokemon() {
  const qc = onQueryClient();
  const { mutate, isPending } = onMutation({
    mutationFn: async (name: string) => {
      const result = await onPost<{ name: string }>('myApi', 'createPokemon', { name });
      if (!result.ok) throw new Error(result.error.message);
      return result.data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['pokemon'] }),
  });

  return (
    <button disabled={isPending} onClick={() => mutate('pikachu')}>
      Create
    </button>
  );
}
```

</details>

### Vue

`onQuery` returns a reactive object; pass a `computed` of options to follow a
reactive key. Call it inside `setup` or an active effect scope so the observer
is disposed automatically.

<details>
<summary>Example: Vue query</summary>

```vue
<script setup lang="ts">
import { computed } from 'vue';
import { onGet } from 'katanakit-js';
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/vue';

const props = defineProps<{ id: number }>();

const query = onQuery(
  computed(() => ({
    queryKey: ['pokemon', props.id],
    queryFn: onSafeQueryFn(() =>
      onGet<{ name: string }>('pokeapi', 'pokemonById', { params: { id: props.id } }),
    ),
    staleTime: 60_000,
  })),
);
</script>

<template>
  <p v-if="query.isPending">Loading…</p>
  <p v-else-if="query.isError" role="alert">{{ query.error?.message }}</p>
  <article v-else>
    <h2>{{ query.data?.name }}</h2>
    <small v-if="query.isFetching">refreshing…</small>
  </article>
</template>
```

</details>

### Solid

`onQuery` returns a reactive store. Pass a getter so the query follows signals.

<details>
<summary>Example: Solid query</summary>

```tsx
import { Show } from 'solid-js';
import { onGet } from 'katanakit-js';
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/solid';

function PokemonCard(props: { id: number }) {
  const query = onQuery(() => ({
    queryKey: ['pokemon', props.id],
    queryFn: onSafeQueryFn(() =>
      onGet<{ name: string }>('pokeapi', 'pokemonById', { params: { id: props.id } }),
    ),
    staleTime: 60_000,
  }));

  return (
    <Show when={!query.isPending} fallback={<p>Loading…</p>}>
      <article>
        <h2>{query.data?.name}</h2>
      </article>
    </Show>
  );
}
```

</details>

### Svelte

`onQuery` returns a Svelte `Readable`; read `$query`. The store is created once,
so wrap it in `{#key id}` or call `refetch()` when the key changes.

<details>
<summary>Example: Svelte query</summary>

```svelte
<script lang="ts">
  import { onGet } from "katanakit-js";
  import { onQuery, onSafeQueryFn } from "katanakit-js/adapters/svelte";

  export let id: number;

  const query = onQuery({
    queryKey: ["pokemon", id],
    queryFn: onSafeQueryFn(() =>
      onGet<{ name: string }>("pokeapi", "pokemonById", { params: { id } }),
    ),
    staleTime: 60_000,
  });
</script>

{#if $query.isPending}
  <p>Loading…</p>
{:else if $query.isError}
  <p role="alert">{$query.error?.message}</p>
{:else}
  <article>
    <h2>{$query.data?.name}</h2>
    <button on:click={() => $query.refetch()}>Refresh</button>
  </article>
{/if}
```

</details>

### Angular

`onQuery` returns one signal per field and must run in an injection context
(field initializer or constructor) so it can clean up through `DestroyRef`.

<details>
<summary>Example: Angular query</summary>

```ts
import { Component } from '@angular/core';
import { onGet } from 'katanakit-js';
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/angular';

@Component({
  selector: 'app-pokemon',
  template: `
    @if (query.isPending()) {
      <p>Loading…</p>
    } @else {
      <article>
        <h2>{{ query.data()?.name }}</h2>
        <button (click)="query.refetch()">Refresh</button>
      </article>
    }
  `,
})
export class PokemonComponent {
  readonly query = onQuery({
    queryKey: ['pokemon', 25],
    queryFn: onSafeQueryFn(() =>
      onGet<{ name: string }>('pokeapi', 'pokemonById', { params: { id: 25 } }),
    ),
    staleTime: 60_000,
  });
}
```

</details>

## Notes

- **One shared cache.** Every adapter uses the same singleton by default, so
  cached data is shared across frameworks in the same app.
- **`client` is stable.** The adapters capture the client for the component's
  lifetime — pass a stable instance.
- **Reactive keys.** React (deps on the serialized key), Vue (`computed`
  options) and Solid (getter options) refetch automatically when the key
  changes. Svelte (store created once) and Angular (options captured at first
  call) need an explicit `refetch()` or re-creation.
- **No repository imports.** Every snippet above is complete on its own; only
  the published package entries are imported.
