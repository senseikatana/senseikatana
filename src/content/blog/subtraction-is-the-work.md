---
title: 'Subtraction is the work'
date: 2026-11-04
readingTime: '6 min'
excerpt: 'Every interface I have shipped got better when I removed something. A short argument for fewer states, plainer words, and one honest default.'
tags: ['process', 'ux']
---

The first draft of a screen almost always has too much in it. Two primary buttons. Three empty states. A helper line explaining a label that already explained itself. None of it is malicious — each piece was added to answer a real question — but the total is a screen nobody can read at a glance.

## Count the states, not the features

When a flow starts to feel heavy I stop adding and start counting. How many states does this component have? If the answer is more than five, the model underneath is wrong, and no amount of polish will fix it. Collapsing two states into one usually deletes an entire branch of copy, a test, and a design review.

> A default that is right most of the time is worth more than a setting that is right every time.

Settings are the most expensive kind of interface: they multiply every state you already have. Before I add a preference I ask whether a better default would make the preference unnecessary. It often does.

## Words are interface

- Say the thing in the place it happens, not in a tooltip three inches away.
- Prefer a verb to a noun-phrase: “Save changes”, not “Changes submission”.
- If a label needs a helper line, replace the label.

None of this is new advice. It is just the advice I have to give myself every single week, because adding feels like progress and removing feels like admitting the first version was wrong. It usually was. Do it anyway, early, before the code hardens around it.
