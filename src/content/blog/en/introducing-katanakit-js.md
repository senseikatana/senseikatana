---
title: Introducing KatanaKit JS
description: A framework-agnostic TypeScript toolkit for the services every project ends up writing twice.
date: 2026-11-28
tags:
  - TypeScript
  - Open source
  - Tooling
readingTime: 4
---

KatanaKit JS started as a private folder of helpers that kept getting copied between projects: typed HTTP calls, result objects, validation at the boundary, date formatting, authorization checks.

## One shape for failure

Every fallible operation returns the same discriminated union: `ok: true` with data, or `ok: false` with an error. No thrown exceptions for expected failures, no guessing which service returns what.

## Adapters, not lock-in

The core has no framework dependency. Astro gets static path helpers, SEO tags and an RSS endpoint; Vue, React and the server runtimes get their own thin adapter entry points. A bundle only includes what the project imports.

## What's next

The documentation covers the Astro adapter, content collections and the service guides. The next milestone is publishing the first stable major across the adapters.
