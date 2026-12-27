---
title: 'Bento Grids With Clear Hierarchy'
date: '2026-03-18'
readingTime: '4 min'
description: 'Why one featured card plus a compact bento grid works better than three equal projects competing for attention.'
tags: ['css', 'design', 'tailwind', 'nuxt']
cover: '/img/blog/bento-hierarchy.svg'
coverAlt: 'One large featured project panel above two smaller bento tiles on a dark grid'
pinned: false
draft: false
---

# Bento Grids With Clear Hierarchy

Three equal cards look tidy in a design file and flat on a real page. When everything is the same size, the eye has no entry point and the section reads like a list of links instead of a curated choice.

## The equal-card trap

Equal cards are easy to generate: a loop, a grid, the same aspect ratio. The problem is that they carry no opinion. If every project is featured, none of them is.

Visitors scan a portfolio for one strong signal before they compare details. Giving the first project its own scale and visual weight answers that first question immediately.

## Pick one hero

Choose a single featured project and give it the full-width slot. It can carry a larger title, a short summary and a scroll-linked expansion without making the other projects feel like afterthoughts.

```vue
<ScrollExpand v-if="featured">
  <StackWorkCard :work="featured" :index="0" :total="works.length" />
</ScrollExpand>

<div v-if="rest.length" class="page-shell">
  <div class="grid gap-4 sm:grid-cols-2">
    <BentoWorkCard
      v-for="(work, index) in rest"
      :key="work.path"
      :work="work"
      :index="index + 1"
    />
  </div>
</div>
```

The hero stays outside the grid because it has a different job: it anchors the section. The grid below handles comparison.

## Let the bento handle the rest

A bento grid is still just CSS grid, but the tiles are compact and visual. Keep each tile focused on the essentials: a distinctive cover, an index, the project name and a short meta line.

```css
.work-bento {
  display: grid;
  gap: clamp(1rem, 2vw, 1.5rem);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
}
```

On narrow screens the tiles stack. On desktop they sit side by side and let the featured card keep the top of the hierarchy.

## Vary the covers, not the chrome

Bento layouts can quickly turn noisy when every tile has its own border, badge and button style. Use one cover component with a small set of generated variants — paper, ink, signal and outline — and rotate those variants by index.

```typescript
const variant = computed(() => String(props.index % 4))
```

The variation catches the eye without adding new visual rules. The card chrome stays consistent, which makes the grid feel like a system rather than a collection of one-offs.

## Keep the DOM honest

Each tile should have one primary link, a clear heading and an accessible name. Avoid nesting interactive elements inside the clickable cover: use a single `NuxtLink` around the tile content and an `aria-label` that names the project.

A bento grid is not about squeezing more boxes onto the screen. It is about giving one thing the spotlight and letting the rest stay easy to scan.
