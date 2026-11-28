---
title: Prisma
description: Lazy Prisma Next (ORM Postgres) client, the data contract and a Prisma-backed assistant store.
group: 'Guides'
order: 2150
---

# Prisma

The `/prisma` subpath ships the database layer built on **Prisma Next**
(`@prisma/orm-postgres`) with a contract-first workflow:

1. **`onPrismaClient()`** — a lazy **singleton** client over
   `@prisma/orm-postgres`; `DATABASE_URL` is read on first call, never at
   import.
2. **`schema.prisma`** — the data contract (`Account`, `Post`, `Conversation`,
   `Message` models) whose generated artifacts are packaged with the library.
3. **`onCreatePrismaStore()` / `PrismaConversationStore`** — a
   `ConversationStore` for the assistant, mirroring the
   [Drizzle](/works/katanakit-js/guides/drizzle) integration so history survives restarts.

## Install

```bash
bun add @prisma/orm-postgres
bun add -D prisma
```

`@prisma/orm-postgres` is an **optional peer dependency** — only imported when
you use the `/prisma` subpath.

## The data contract

Edit `src/prisma/schema.prisma`, then regenerate the contract artifacts:

```bash
bunx --bun prisma contract emit
```

This regenerates `src/prisma/schema.d.ts` and `src/prisma/schema.json`
(generated — never hand-edit them). The CLI reads its configuration from
`prisma.config.ts` at the repo root, which resolves `DATABASE_URL`.

```bash
bunx --bun prisma db init             # create tables in the database
bunx --bun prisma migration status    # show migration status
```

## Client

```ts
import { onPrismaClient } from 'katanakit-js/prisma';

const db = onPrismaClient(); // reads DATABASE_URL from the environment

const accounts = await db.orm.public.Account.findMany();
```

`DATABASE_URL` must be in the process environment — the package never loads
`.env` itself (Bun reads it automatically; on Node use
`node --env-file=.env`). You can pass the URL explicitly:

```ts
const db = onPrismaClient('postgresql://user:pass@localhost:5432/mydb');
```

The client is a module-level singleton: the second call returns the same
instance, whichever URL variant you used.

:::warning[Lazy, but required at first use]
Importing `katanakit-js/prisma` never throws. The first call to a query with no
`DATABASE_URL` throws a clear error, so the failure happens when you use the
database, not when your app boots.
:::

## Assistant store

`onCreatePrismaStore()` returns the `ConversationStore` contract used by the
[assistant](/works/katanakit-js/guides/assistant):
`create(channel?)`, `exists(sessionId)`, `append(sessionId, message)`,
`getHistory(sessionId)` and `reset(sessionId)` — persisted in the
`Conversation` / `Message` tables.

```ts
import { PrismaConversationStore } from 'katanakit-js/prisma';

await PrismaConversationStore.append('session-1', {
  role: 'user',
  content: 'Book a table for two',
});
```

`PrismaConversationStore` is the shared default instance; use
`onCreatePrismaStore()` when you need a dedicated one.

## Switching between Prisma and Drizzle

The `Conversation`/`Message` tables are described by both integrations, so you
can switch databases without a migration: the
[Drizzle](/works/katanakit-js/guides/drizzle) adapter declares the same shapes. Use Prisma when you want
the generated contract and migrations; use Drizzle when you want a thin typed
layer with no code generation.

## Related

- [Drizzle ORM](/works/katanakit-js/guides/drizzle) — the alternative Postgres integration.
- [Assistant](/works/katanakit-js/guides/assistant) — the AI assistant that consumes the store.
- [Architecture](/works/katanakit-js/start/architecture) — where `prisma/` sits in the layout.
- [API Reference](https://senseikatana.com/en/docs/api/) — every export, generated from source.
