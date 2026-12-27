---
locale: es
slug: scroll-linked-expansion-without-a-motion-library
title: 'Expansión ligada al scroll sin librería de animación'
date: '2026-02-12'
readingTime: '5 min de lectura'
description: 'Usar una tarea de scroll, una propiedad CSS y clip-path para abrir una tarjeta destacada de lado a lado.'
tags: ['css', 'nuxt', 'animation', 'typescript']
cover: '/img/blog/scroll-linked-expansion.svg'
coverAlt: 'Un marco de tarjeta redondeado que se abre hasta ocupar todo el ancho mientras avanza un marcador de scroll'
pinned: false
draft: false
---

# Expansión ligada al scroll sin librería de animación

Una tarjeta destacada que empieza alineada con la página y se abre a todo el ancho al hacer scroll parece cara. En la práctica solo necesita tres piezas pequeñas: un envoltorio con un valor de progreso, un `clip-path` movido por ese valor y un atajo para quien prefiere menos movimiento.

## Empieza con una caja a todo el ancho

`clip-path` solo puede recortar lo que ya está dentro de la caja del elemento. Si la tarjeta vive dentro de un contenedor estrecho, nunca podrá expandirse más allá de ese contenedor.

Coloca el envoltorio que se expande directamente dentro de una sección de ancho completo y deja que la tarjeta interior lo llene. El margen inicial lo crea `clip-path`, no los márgenes CSS.

```html
<section class="section">
  <div class="scroll-expand" data-expand>
    <article class="stack-card">…</article>
  </div>
</section>
```

## Mueve una sola propiedad personalizada

El único JavaScript necesario es una tarea de scroll que convierte la posición del elemento en un valor entre `0` y `1`. No hay bucle de animación: cuando cambia el valor, CSS hace el resto.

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

Agrupa las lecturas y escrituras en un único callback de `requestAnimationFrame` para que varios bloques que se expanden en la misma página no compitan por el hilo del scroll.

## Recorta en vez de animar el layout

Animar `width` o los márgenes horizontales obliga al navegador a recalcular el layout en cada fotograma. `clip-path` deja la caja intacta y solo cambia lo que se pinta.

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

Con `--p: 0` la tarjeta coincide con el ancho de la página y conserva las esquinas redondeadas. Con `--p: 1` el recorte y el radio llegan a cero y la tarjeta ocupa los dos bordes del viewport.

## Mantén el contenido alineado mientras se abre el marco

Recortar un elemento a todo el ancho también recorta lo que esté pegado a sus bordes. Da a la capa interior un padding que siga la misma curva para que el título permanezca dentro de la tarjeta visible al principio y acabe en el margen de la página cuando está completamente abierta.

```css
.scroll-expand .stack-overlay {
  padding-inline: calc(
    var(--edge) + (1 - var(--p)) * clamp(0.75rem, 2vw, 2rem)
  );
}
```

La portada sigue ocupando toda la caja, así que lo visual se expande con suavidad mientras el texto nunca queda cortado.

## Haz que el estado estático sea el estado final

Define `--p: 1` en CSS y trata la animación como una mejora. Si JavaScript falla o el navegador no soporta la propiedad, la tarjeta se muestra completamente expandida. Con `prefers-reduced-motion: reduce`, salta la tarea de scroll y elimina `clip-path` por completo.

Así el efecto se puede reutilizar en varios proyectos: el componente no sabe nada de proyectos y la hoja de estilos solo necesita un envoltorio, un valor de progreso y una caja recortada.
