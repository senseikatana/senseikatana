---
title: Seed data example
description: Faker-driven fixtures you can regenerate for tests and demos.
group: 'Examples'
order: 7030
---

# Seed data example

Deterministic **users, products and orders** generated with the Faker service
and written to JSON with the filesystem helpers — the two Node/Bun features
working together.

| Output              | What it shows                                                                 |
| ------------------- | ----------------------------------------------------------------------------- |
| `out/users.json`    | `onFakeList` + `onFakeUuid` / `onFakeFullName` / `onFakeEmail` / `onFakeDate` |
| `out/products.json` | Composing helpers into a domain shape (name, description, price, stock)       |
| `out/orders.json`   | Relations between generated entities (`userId`, `productId`)                  |

## Run it

Save the script below as `scripts/seed-data.ts` and run it with Bun. The only
extra dependency is the optional Faker peer.

```bash
bun add @faker-js/faker
bun run scripts/seed-data.ts

# optional custom output directory:
bun run scripts/seed-data.ts /tmp/my-seed
```

<details>
<summary>Example: complete seed script</summary>

```ts
import {
  onEnsureDir,
  onFakeDate,
  onFakeEmail,
  onFakeFullName,
  onFakeList,
  onFakeNumber,
  onFakeSeed,
  onFakeSetDefaultRefDate,
  onFakeText,
  onFakeUuid,
  onGetDirname,
  onJoinPath,
  onReadJsonFile,
  onWriteJsonFile,
} from 'katanakit-js';

interface SeedUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

interface SeedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
}

interface SeedOrder {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  placedAt: string;
}

/** Lowercase lorem words → Title Case product names. */
function toTitleCase(value: string): string {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

// 1. Pin the randomness: same seed + same reference date = reproducible data.
await onFakeSeed(42);
await onFakeSetDefaultRefDate('2026-01-01');

// 2. Users — onFakeList calls the factory `count` times.
const users: SeedUser[] = await onFakeList(
  async () => ({
    id: await onFakeUuid(),
    fullName: await onFakeFullName(),
    email: await onFakeEmail(),
    createdAt: (await onFakeDate('2024-01-01')).toISOString(),
  }),
  5,
);

// 3. Products — compose helpers into your own domain shape.
const products: SeedProduct[] = await onFakeList(
  async () => ({
    id: await onFakeUuid(),
    name: toTitleCase(await onFakeText(2)),
    description: toTitleCase(await onFakeText(10)),
    price: await onFakeNumber(5, 250),
    stock: await onFakeNumber(0, 120),
  }),
  8,
);

// 4. Orders — the factory receives the index, handy for relations.
const orders: SeedOrder[] = await onFakeList(
  async (index) => ({
    id: await onFakeUuid(),
    userId: users[index % users.length].id,
    productId: products[index % products.length].id,
    quantity: await onFakeNumber(1, 6),
    placedAt: (await onFakeDate('2025-01-01')).toISOString(),
  }),
  12,
);

// 5. Write the JSON files to `out/` (or the first CLI argument).
const moduleDir = await onGetDirname(import.meta.url);
const outDir = process.argv[2] ?? (await onJoinPath(moduleDir, '..', 'out'));
await onEnsureDir(outDir);

const files: Array<[string, unknown]> = [
  ['users.json', users],
  ['products.json', products],
  ['orders.json', orders],
];

for (const [name, data] of files) {
  const written = await onWriteJsonFile(await onJoinPath(outDir, name), data);
  if (!written.ok) {
    throw new Error(`[${written.error.code}] ${written.error.message}`);
  }
  console.log(`• ${name} → ${written.data}`);
}

// 6. Read one back (same Safe Result contract) and summarize.
const check = await onReadJsonFile<SeedUser[]>(await onJoinPath(outDir, 'users.json'));
console.log(
  check.ok
    ? `• round-trip ok: ${check.data.length} users, ${products.length} products, ${orders.length} orders`
    : `• round-trip failed: ${check.error.code}`,
);
```

</details>

## Determinism

```ts
await onFakeSeed(42); // sets (and returns) the seed
await onFakeSetDefaultRefDate('2026-01-01'); // pins relative dates
```

Same seed + same reference date + same call order + same faker major =
byte-identical files. `onFakeSeed()` with no arguments rolls a fresh random seed
and returns it — log it in CI and pass it back later to replay the run.

## Adapting it

- Swap the interfaces for your schema and the JSON writer for your DB seeder
  (`prisma.user.createMany({ data: users })`, Drizzle, raw SQL…).
- `onFakeList(factory, count)` passes the zero-based index, which is handy for
  relations (`users[index % users.length]`) or unique values.
- Keep generation in scripts/tests or server-side: faker is an optional peer
  (`bun add @faker-js/faker`) and never ships in your browser bundle.
- The filesystem helpers return Safe Results (`{ data, error, ok }`) with the
  native errno code — check `written.ok` before assuming the file exists.
