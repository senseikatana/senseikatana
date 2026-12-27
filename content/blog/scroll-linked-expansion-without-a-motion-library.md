---
title: 'Scroll-Linked Expansion Without a Motion Library'
date: '2026-02-12'
readingTime: '5 min'
description: 'Using one scroll task, a CSS custom property and clip-path to open a featured card edge to edge.'
tags: ['css', 'nuxt', 'animation', 'typescript']
cover: '/img/blog/scroll-linked-expansion.svg'
coverAlt: 'A rounded card frame opening into a full-bleed panel while a scroll progress marker advances'
pinned: false
draft: false
---

# Scroll-Linked Expansion Without a Motion Library

A featured card that starts aligned with the page and opens to full width as you scroll looks expensive. In practice it needs three small pieces: a wrapper with a progress value, a `clip-path` driven by that value and a shortcut for people who prefer less motion.

## Start with a full-bleed box

`clip-path` can only crop what is already inside the element box. If the card lives inside a narrow container, it can never expand past that container.

Place the expanding wrapper directly inside a full-width section and let the inner card fill it. The initial inset is created by `clip-path`, not by margins.

```html
<section class="section">
  <div class="scroll-expand" data-expand>
    <article class="stack-card">…</article>
  </div>
</section>
```

## Drive one custom property

The only JavaScript needed is a scroll task that maps the element's position to a value between `0` and `1`. There is no animation loop: when the value changes, CSS does the rest.

```typescript
const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

const updateExpand = (element: HTMLElement, viewportHeight: number) => {
  const progress = clamp(
    1 - (element.getBoundingClientRect().top - viewportHeight * 0.1) /
      (viewportHeight * 0.75),
  )
  element.style.setProperty('--p', progress.toFixed(4))
}
```

Batch the reads and writes in a single `requestAnimationFrame` callback so several expanding blocks on one page do not fight the scroll thread.

## Clip instead of animating layout

Animating `width` or horizontal margins forces the browser to recalculate layout on every frame. `clip-path` leaves the box untouched and only changes what is painted.

```css
.scroll-expand {
  --p: 1;
  --edge: calc(var(--gutter) + max(0px, (100% - 110rem) / 2));
  --inset: calc((1 - var(--p)) * var(--edge));

  clip-path: inset(
    0 var(--inset) 0 var(--inset) round
      calc((1 - var(--p)) * var(--radius))
  );
  will-change: clip-path;
}
```

At `--p: 0` the card matches the page shell and keeps its rounded corners. At `--p: 1` the inset and radius reach zero and the card bleeds to both edges of the viewport.

## Keep content aligned while the frame opens

Cropping a full-width element also crops anything placed at its edges. Give the inner overlay a padding that follows the same curve so the title stays inside the visible card at the start and lands on the page gutter when fully open.

```css
.scroll-expand .stack-overlay {
  padding-inline: calc(
    var(--edge) + (1 - var(--p)) * clamp(0.75rem, 2vw, 2rem)
  );
}
```

The cover still spans the whole box, so the visual expands smoothly while the text never gets clipped.

## Make the static state the final state

Set `--p: 1` in CSS and treat the animation as an enhancement. If JavaScript fails or the browser does not support the property, the card renders fully expanded. With `prefers-reduced-motion: reduce`, skip the scroll task and remove `clip-path` entirely.

That keeps the effect reusable across projects: the component knows nothing about projects, and the stylesheet only needs a wrapper, a progress value and one clipped box.
