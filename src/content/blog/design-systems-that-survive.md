---
title: 'Design systems that survive a reorg'
date: 2026-09-18
readingTime: '8 min'
excerpt: 'Tokens outlive teams. The systems I have kept alive share three habits: narrow primitives, written decisions, and a migration path for every breaking change.'
tags: ['design systems', 'engineering']
---

Every design system I have seen die, died the same way: the people who understood it left, and the code kept its opinions without keeping its reasons. The components stayed. The documentation did not.

## Few primitives, loudly documented

A small primitive set with written reasoning beats a large set with none. If a component exists, there should be a paragraph somewhere saying what problem it solves and what it deliberately does not do. That paragraph is what the next team reads when they consider forking it.

## Every breaking change ships with its migration

- Rename with a codemod, not a Slack announcement.
- Keep the old name as a deprecated export for one minor cycle.
- Log usage from the component itself so you know who still depends on it.

The point is not to avoid breaking changes — a system that never breaks is a system nobody is using. The point is that a breaking change should cost the consumer one command, not one afternoon.

> Write the migration before you write the release notes. If the migration is painful, the API is wrong.
