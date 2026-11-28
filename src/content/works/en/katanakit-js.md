---
title: KatanaKit JS
description: A framework-agnostic TypeScript service toolkit with typed HTTP, validation, caching and first-class adapters for Astro, Vue, React and server runtimes.
client: Open source
year: 2026
role: Designer and developer
timeline: Ongoing
team: Solo
readingTime: 8
tags:
  - TypeScript
  - Developer tools
  - Open source
---

KatanaKit JS is a toolkit for the services every product needs before it can be a product: typed HTTP calls, result objects, validation at the boundary, authorization checks, caching and dates.

## One contract, every runtime

The core is framework-agnostic and safe to import during SSR. A fallible operation returns a discriminated union instead of throwing, so callers branch once and move on.

## The Astro adapter

This site uses it: `useAstroPathsFrom` builds the static paths for the blog, services and works collections, and the RSS endpoint and SEO helpers live in the same adapter entry point.

## Documentation

The full docs live at [senseikatana.com/en/docs](https://senseikatana.com/en/docs/). The source and issue tracker are on [GitHub](https://github.com/senseikatana/katanakit-js).
