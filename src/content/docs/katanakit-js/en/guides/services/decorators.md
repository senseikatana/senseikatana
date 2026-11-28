---
title: Decorators
description: 'Composable function decorators — retry, cache and logging — added at composition time without modifying the wrapped function.'
group: 'Services'
order: 3050
---

# Decorators

The `infrastructure/decorators/` module ships three composable **decorators**
that wrap a function and add cross-cutting behaviour **at composition time**
(Open/Closed): the original function is never modified.

They are exported from the **main barrel** of `katanakit-js`:

```ts
import { CacheDecorator, LoggerDecorator, RetryDecorator } from 'katanakit-js';
```

Unlike `use*` utilities they stay PascalCase on purpose — they are composable
decorators, not public utility functions.

## RetryDecorator(fn, retries?, delayMs?)

Re-runs an **async** function when it throws, with a fixed delay between
attempts. The default is `3` retries with `1000 ms` between them; the last error
propagates when every attempt fails.

```ts
import { RetryDecorator } from 'katanakit-js';

const fetchWithRetry = RetryDecorator(() => fetch('/api/orders'), 3, 500);

const orders = await fetchWithRetry();
```

:::warning[Safe Results are not retried]
Only **thrown** errors trigger a retry. KatanaKit's Safe Result helpers
(`onFetch`, `onGet`, ...) never throw — they return `{ ok: false }`. To retry
those, make `fn` throw on failure or check `result.ok` inside `fn`.
:::

**Real use case** — flaky third-party HTTP calls: retry transient network
failures without duplicating the loop in every call site.

## CacheDecorator(fn, options?)

Memoizes the resolved value of an async function by key. The default key is the
JSON-serialized arguments; pass `keyFn` for custom keys. Entries expire after
`ttlMs` (lazily, on the next request) or live forever when `ttlMs` is `0`.

```ts
import { CacheDecorator } from 'katanakit-js';

const getUser = CacheDecorator(fetchUser, { ttlMs: 60_000 });
const user = await getUser(1); // fetches
const again = await getUser(1); // serves from cache

getUser.onClearCache();
const size = getUser.onCacheSize(); // entries currently held
```

**Real use case** — rate-limited or expensive data: cache a pricing table for a
minute, and clear it eagerly when the source notifies you of a change.

## LoggerDecorator(fn, label?, level?)

Traces every call: `start` with the arguments, `ok (Nms)` with the result, or
`error (Nms)` for failures (async and sync), through `onLogger`.

```ts
import { LoggerDecorator } from 'katanakit-js';

const traced = LoggerDecorator(postPayment, 'post-payment', 'warn');
await traced(order);
// [post-payment] start { args: [...] }
// [post-payment] ok (12ms) { result: {...} }
```

:::danger[Secrets are logged verbatim]
Arguments and results are logged as-is. Never decorate a function that receives
or returns secrets (API keys, tokens, passwords) — wrap a redacting adapter
instead.
:::

**Real use case** — observability for business operations: trace a checkout or a
sync job end to end, with durations, without editing the operation itself.

## Composition

Decorators compose because each one returns a function of the same shape:

```ts
import { CacheDecorator, LoggerDecorator, RetryDecorator } from 'katanakit-js';

const robust = RetryDecorator(
  LoggerDecorator(CacheDecorator(loadRates, { ttlMs: 60_000 }), 'load-rates'),
  2,
  250,
);
```

Order matters: here the logger sees every retry attempt, while the cache sits
closest to the source so retries re-run only what actually failed.

## Related

- [Architecture](/works/katanakit-js/start/architecture) — the Decorator pattern in the toolkit.
- [API Reference](https://senseikatana.com/en/docs/api/) — every export, generated from source.
