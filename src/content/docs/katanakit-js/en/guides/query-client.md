---
title: Query Client
description: TanStack Query Core, bundled with KatanaKit. Cache, deduplicate, retry, invalidate and refetch server state with the Safe Result pattern.
group: 'Guides'
order: 2160
---

KatanaKit bundles [TanStack Query Core](https://tanstack.com/query) as a dependency — you install `katanakit-js` and the engine comes with it, no extra install. KatanaKit re-exports the full `@tanstack/query-core` API and adds:

- **Framework bindings** (`onQuery` / `onMutation`) for React, Vue, Solid, Svelte and Angular, returning TanStack's native result object (`isPending`, `isFetching`, `isSuccess`, `isError`, `data`, `error`, `status`, `refetch`, …).
- **`onSafeQueryFn`** — bridges KatanaKit's Safe Result (`{ data, error, ok }`) to TanStack's throw-on-error `queryFn`.

Everything TanStack gives you is available: stale-while-revalidate, focus/reconnect refetch, retries with exponential backoff, request deduplication, garbage collection, infinite queries, optimistic updates and devtools.

## Quick start

```tsx
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/react';
import { onGet, defineApiConfig } from 'katanakit-js';

defineApiConfig({
  pokeapi: {
    baseUri: 'https://pokeapi.co/api/v2',
    endpoints: { pokemonById: '/pokemon/:id/' },
  },
});

function Pokemon({ id }: { id: number }) {
  const { data, isPending, isError, error } = onQuery({
    queryKey: ['pokemon', id],
    queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id } })),
    staleTime: 60_000,
  });

  if (isPending) return <div>Loading…</div>;
  if (isError) return <div>{error.message}</div>;
  return <div>{data?.name}</div>;
}
```

`onSafeQueryFn` unwraps the Safe Result: on `ok: false` it throws `error`, so TanStack can retry and surface it through `error` / `isError`.

## The shared client

All adapters share one module-level `QueryClient` unless you pass your own:

```ts
import { onQueryClient, onInitQueryClient } from 'katanakit-js';

// Configure the shared client once (defaults for every query).
onInitQueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 2, refetchOnWindowFocus: true },
  },
});

// Access it anywhere to invalidate, prefetch, set data, …
const qc = onQueryClient();
await qc.invalidateQueries({ queryKey: ['pokemon'] });
```

Pass a scoped client as the second argument when you need isolation (e.g. tests):

```ts
import { QueryClient } from 'katanakit-js';

const client = new QueryClient();
onQuery({ queryKey: ['a'], queryFn: fetchA }, client);
```

On the **server** (SSR), don't use the module singleton — create one client per request with `onCreateQueryClient()` and dehydrate/hydrate around the request, otherwise cached data can leak across users:

```ts
import { onCreateQueryClient, dehydrate } from 'katanakit-js';

const client = onCreateQueryClient();
await client.prefetchQuery({ queryKey, queryFn });
const state = dehydrate(client); // ship to the client and hydrate()
```

## onQuery

The returned object is TanStack's native `QueryObserverResult`:

| Field                   | Type                                | Meaning                                                        |
| ----------------------- | ----------------------------------- | -------------------------------------------------------------- |
| `data`                  | `T \| undefined`                    | Last successful data.                                          |
| `error`                 | `TError \| null`                    | Last error.                                                    |
| `isPending`             | `boolean`                           | No data yet (first load).                                      |
| `isFetching`            | `boolean`                           | A request is in flight (first load **or** background refetch). |
| `isLoading`             | `boolean`                           | `isPending && isFetching`.                                     |
| `isSuccess` / `isError` | `boolean`                           | Derived from `status`.                                         |
| `isStale`               | `boolean`                           | Data is older than `staleTime`.                                |
| `status`                | `"pending" \| "error" \| "success"` | Query status.                                                  |
| `fetchStatus`           | `"fetching" \| "paused" \| "idle"`  | Fetch activity (separate from status).                         |
| `refetch`               | `() => Promise<…>`                  | Manually refetch.                                              |

Use `isPending` for "no data yet" and `isFetching` for "a background refetch is running" — that's what makes stale-while-revalidate work without blanking your UI.

:::code-group

```tsx [React]
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/react';

const query = onQuery({
  queryKey: ['pokemon', id],
  queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id } })),
});
// query.data, query.isPending, query.isError, query.error, query.status…
```

```vue [Vue]
<script setup>
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/vue';

const query = onQuery({
  queryKey: ['pokemon', id],
  queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id } })),
});
// query.data, query.isPending, query.isError, query.status (reactive)
</script>
```

```tsx [Solid]
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/solid';

const query = onQuery(() => ({
  queryKey: ['pokemon', id()],
  queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id: id() } })),
}));
// query.data, query.isPending, query.isError… (reactive store)
```

```svelte [Svelte]
<script lang="ts">
  import { onQuery, onSafeQueryFn } from "katanakit-js/adapters/svelte";

  const query = onQuery({
    queryKey: ["pokemon", 25],
    queryFn: onSafeQueryFn(() => onGet("pokeapi", "pokemonById", { params: { id: 25 } })),
  });
</script>

{#if $query.isPending}
  <div>Loading…</div>
{:else}
  <div>{$query.data?.name}</div>
{/if}
```

```ts [Angular]
import { onQuery, onSafeQueryFn } from "katanakit-js/adapters/angular";

readonly query = onQuery({
  queryKey: ["pokemon", 25],
  queryFn: onSafeQueryFn(() => onGet("pokeapi", "pokemonById", { params: { id: 25 } })),
});
// query.data(), query.isPending(), query.isError()… (signals)
```

:::

## onMutation

Mutations run a `mutationFn` and expose `isPending`, `data`, `error`, `mutate`, `reset`:

:::code-group

```tsx [React]
import { onMutation, onQueryClient } from 'katanakit-js/adapters/react';
import { onPost } from 'katanakit-js';

function CreateUser() {
  const qc = onQueryClient();
  const { mutate, isPending } = onMutation({
    mutationFn: (name: string) => onPost('api', 'createUser', { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  return (
    <button disabled={isPending} onClick={() => mutate('Ada')}>
      Create
    </button>
  );
}
```

```vue [Vue]
<script setup>
import { onMutation, onQueryClient } from "katanakit-js/adapters/vue";
import { onPost } from "katanakit-js";

const qc = onQueryClient();
const mutation = onMutation({
  mutationFn: (name: string) => onPost("api", "createUser", { name }),
  onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
});
</script>

<template>
  <button :disabled="mutation.isPending" @click="mutation.mutate('Ada')">Create</button>
</template>
```

```tsx [Solid]
import { onMutation, onQueryClient } from 'katanakit-js/adapters/solid';

const qc = onQueryClient();
const mutation = onMutation(() => ({
  mutationFn: (name: string) => onPost('api', 'createUser', { name }),
  onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
}));
```

```svelte [Svelte]
<script lang="ts">
  import { onMutation, onQueryClient } from "katanakit-js/adapters/svelte";

  const qc = onQueryClient();
  const mutation = onMutation({
    mutationFn: (name: string) => onPost("api", "createUser", { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
</script>

<button disabled={$mutation.isPending} on:click={() => $mutation.mutate("Ada")}>Create</button>
```

```ts [Angular]
import { onMutation, onQueryClient } from "katanakit-js/adapters/angular";

private readonly qc = onQueryClient();
readonly mutation = onMutation({
  mutationFn: (name: string) => onPost("api", "createUser", { name }),
  onSuccess: () => this.qc.invalidateQueries({ queryKey: ["users"] }),
});
```

:::

## Framework-free (vanilla TS)

Not every runtime is a framework. `katanakit-js/adapters/vanilla` returns the raw
`QueryObserver`, so you own the subscribe/render loop — for DOM, canvas, a CLI, a
worker, a terminal UI:

```ts
import { onQuery, onSafeQueryFn } from 'katanakit-js/adapters/vanilla';
import { onGet } from 'katanakit-js';

const observer = onQuery({
  queryKey: ['pokemon', 25],
  queryFn: onSafeQueryFn(() => onGet('pokeapi', 'pokemonById', { params: { id: 25 } })),
});

const render = () => {
  const { data, isPending, isFetching, isError, error } = observer.getCurrentResult();
  // paint `data` / `isPending` / `error` wherever you want
};

const unsubscribe = observer.subscribe(render); // starts fetching
render(); // paint the current state immediately

// later
unsubscribe();
observer.destroy();
```

The framework adapters are exactly this plus a reactivity bridge. See
[`examples/query/`](https://github.com/senseikatana/katanakit-js/tree/dev/examples/query)
for a runnable vanilla walkthrough plus React, Vue, Solid, Svelte and Angular demos.

## The engine, re-exported

The full `@tanstack/query-core` surface is re-exported from `katanakit-js`, so you can use the engine directly — `QueryClient`, `QueryObserver`, `MutationObserver`, `focusManager`, `onlineManager`, `dehydrate` / `hydrate`, `QueryCache`, `MutationCache`, and every type:

```ts
import {
  QueryClient,
  QueryObserver,
  focusManager,
  onlineManager,
  dehydrate,
  hydrate,
  keepPreviousData,
} from 'katanakit-js';
```

Need the TanStack devtools? Install `@tanstack/query-devtools` and point it at `onQueryClient()` — the cache is the standard TanStack one.
