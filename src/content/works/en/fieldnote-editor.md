---
title: Redesigning the editor that field engineers actually trust
description: Cut average report time from 11 minutes to 4 by rebuilding the note editor around offline-first sync, not adding features on top of it.
client: Fieldnote
year: 2025
role: Lead product designer
timeline: 14 weeks
team: 2 engineers, 1 PM
readingTime: 6
tags:
  - Product design
  - Field operations
  - Offline-first
cover: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1400'
testimonial:
  quote: Nobody on the team thinks about the editor anymore, which is exactly the point. It just works, even out of signal.
  author: Marcus Boyle, Engineering Lead at Fieldnote
results:
  - value: 4 min
    label: Average report time, down from 11
  - value: 92%
    label: Field adoption within a quarter
  - value: '0'
    label: Reports lost to dropped connections since launch
---

## The problem

Fieldnote's engineers file inspection reports from sites with patchy signal — the bottom of a wind turbine, a basement plant room, a truck cab between stops. The existing editor synced on every keystroke, so a dropped connection didn't just pause saving, it silently discarded it. Support tickets about "where did my report go" outnumbered every other category combined.

## What we tried first

The obvious fix was a longer retry queue and a "saving…" indicator that stayed honest about connection state. It shipped in a week and made the problem worse: engineers now watched a spinner that never resolved, then closed the tab anyway. The editor needed to stop treating the network as a dependency, not get better at apologising for it.

## The rebuild

Every report now writes to local storage first and syncs in the background whenever a connection exists, with the UI never blocking on it. Conflicts — two engineers editing the same report after a signal gap — resolve with a field-level merge and a manual review only when the same field changed on both sides, which turned out to be rare enough to not need solving upfront.

## The result

Three months after launch, average report time had dropped from 11 minutes to 4, and adoption in the field crews that had quietly gone back to paper recovered fully. No report has been lost to a dropped connection since.
