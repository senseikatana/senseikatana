---
title: Documentation
description: Where every hand-written document lives, and what each folder covers.
group: 'Reference'
order: 14000
---

# Documentation

Every hand-written document in this repository lives under `docs/`. The folders
below mirror what each page describes, so documentation sits together in one
place instead of scattered across the code it explains.

## Overview

- [Project README](https://github.com/senseikatana/katanakit-js/blob/main/README.md) — install, API surface, adapters and release flow.
- [Changelog](https://github.com/senseikatana/katanakit-js/blob/main/CHANGELOG.md) — released versions only, generated from commit subjects.

## Examples

Each example page is self-contained: the code is embedded in the page, there is
no external demo project to clone or build.

- **Assistant demo** — a tool-calling assistant with a confined file reader.
- **Dashboard** — every UI component composed into one admin screen.
- **Query examples** — the same cache through six framework adapters.
- **Seed data** — Faker-driven fixtures you can regenerate.

## Packages

- [@katanakit/ui](/works/katanakit-js/packages/katanakit-ui) — pure class builders and DOM factories.
- [Tailwind components](/works/katanakit-js/packages/tailwind-components) — the copy-paste snippet catalog.

## Generated pages

`docs/api/` and `docs/changelog.md` are build output from
`scripts/docs-prepare.mjs` and are gitignored. Run `bun run docs` to rebuild
them; never edit them by hand.
