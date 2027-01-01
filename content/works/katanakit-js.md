---
title: 'KatanaKit JS'
summary: 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.'
description: 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.'
tags: ['typescript', 'bun', 'architecture', 'open source', 'npm']
liveUrl: 'https://www.npmjs.com/package/katanakit-js'
sourceUrl: 'https://github.com/senseikatana/katanakit-js'
year: '2026'
role: 'Author & maintainer'
client: 'Open source · KatanaKit'
category: 'KatanaKit'
disciplines: ['Open source']
sortOrder: 7
cover: '/img/works/katanakit-js.png'
coverAlt: 'Editorial cover for KatanaKit JS'
featured: false
results:
  - label: 'Subpath exports'
    value: '4'
  - label: 'ADR documents'
    value: '3'
shots: []
---

## Context

KatanaKit JS is a framework-agnostic TypeScript service toolkit. It gives applications a small core with clear boundaries instead of another wrapper around a framework. The core depends on nothing: domain rules and use cases expose ports, and adapters live behind subpath exports.

## Installation

The package is published on npm and ships ESM only. The core has no framework dependency, so it installs clean in a server build or in a browser bundle.

```bash
bun add katanakit-js
```

## Getting started

Declare the API once, call it, and branch on the result. Nothing throws for an expected failure.

```ts
import { defineApiConfig, onGet } from "katanakit-js";

// 1. Declare the API once, at module scope.
defineApiConfig({
  pokeapi: {
    baseUri: "https://pokeapi.co/api/v2",
    endpoints: { pokemonById: "/pokemon/:id/" },
  },
});

// 2. Call it. The path params are typed from the endpoint name.
const result = await onGet<{ name: string }>("pokeapi", "pokemonById", {
  params: { id: 25 },
});

// 3. Branch. `result.ok` narrows the union for you.
if (result.ok) {
  console.log(result.data.name); // "pikachu"
} else {
  console.error(result.error.message);
}
```

### Safe results

This is the convention the whole toolkit follows. A fallible operation returns a discriminated union instead of throwing, so the interesting part of the code is never the `try`/`catch` around a network call.

```ts
type SafeResult<T, E> =
  | { data: T;    error: null; ok: true  }
  | { data: null; error: E;   ok: false };
```

`ok: false` means *the call failed*. `data: null` with `ok: true` means *it succeeded and the answer is legitimately nothing*: a missing record is not an error, and the two are never collapsed into one.

### Validate at the boundary

Parsing an untrusted payload is the one thing worth doing every time. It turns a runtime surprise into a compile-time error.

```ts
import { onValidate } from "katanakit-js";
import { z } from "zod";

const Pokemon = z.object({
  id: z.number(),
  name: z.string(),
  types: z.array(z.object({ type: z.object({ name: z.string() }) })),
});

const parsed = onValidate(Pokemon, await result.data);

if (parsed.ok) {
  parsed.data.types[0]?.type.name; // fully typed
} else {
  console.error(parsed.error.message);
}
```

## Architecture

The core is hexagonal: domain rules and use cases depend on ports, never on the HTTP client, the database or the framework. Adapters implement those ports and live behind their own entry point.

```ts
// Only the HTTP client: no logger, no auth, no DOM.
import { onGet } from "katanakit-js/http";
```

- Hexagonal core with ports and adapters.
- Safe results for operations that can fail.
- Adapter subpath exports to keep bundles small.
- Architecture decision records versioned with the code.
- Docs as code, generated alongside the package.

## What I learned

A toolkit earns its place when it makes the boring path the easy path. Explicit boundaries and predictable errors matter more than clever abstractions.
