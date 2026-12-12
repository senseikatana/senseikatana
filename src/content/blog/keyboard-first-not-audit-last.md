---
title: 'Keyboard first, audit last'
date: 2026-07-02
readingTime: '5 min'
excerpt: 'Accessibility audits find problems. Building with the keyboard in hand prevents them. Notes from twelve years of shipping focus states nobody had to retrofit.'
tags: ['a11y', 'craft']
---

The cheapest accessibility work happens before the first commit, when the only thing on screen is a heading and a form. By the time an audit arrives, every missed focus state is a conversation with three teams about scope.

## Tab through the figma

Before I hand a flow to engineering I walk it with the keyboard in my head: what receives focus, in what order, what happens when a dialog opens, where focus goes when it closes. Ninety percent of the a11y bugs I have shipped were decided at that moment, not in the code.

- One visible focus style, never outline: none without a replacement.
- Dialogs move focus in and return it on close.
- Announce what changed, not what happened.
- Test the whole flow with a screen reader once, not the components forever.

None of this is a checkbox, and none of it is finished. But a flow built this way needs an audit to confirm it, rather than to rescue it.
