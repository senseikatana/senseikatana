---
locale: es
slug: bento-grids-with-clear-hierarchy
title: 'Grids bento con jerarquía clara'
date: '2026-03-18'
readingTime: '4 min de lectura'
description: 'Por qué una tarjeta destacada y un grid bento compacto funcionan mejor que tres proyectos iguales compitiendo por la atención.'
tags: ['css', 'design', 'tailwind', 'nuxt']
cover: '/img/blog/bento-hierarchy.svg'
coverAlt: 'Un panel grande de proyecto destacado sobre dos baldosas bento más pequeñas en una cuadrícula oscura'
pinned: false
draft: false
---

# Grids bento con jerarquía clara

Tres tarjetas iguales quedan ordenadas en un archivo de diseño y planas en una página real. Cuando todo tiene el mismo tamaño, el ojo no tiene un punto de entrada y la sección se lee como una lista de enlaces en lugar de una selección cuidada.

## La trampa de las tarjetas iguales

Las tarjetas iguales son fáciles de generar: un bucle, una cuadrícula y el mismo aspecto. El problema es que no transmiten ninguna opinión. Si todos los proyectos están destacados, ninguno lo está.

Quien visita un portfolio busca primero una señal fuerte antes de comparar detalles. Dar al primer proyecto su propia escala y peso visual responde a esa primera pregunta de inmediato.

## Elige un único protagonista

Escoge un proyecto destacado y dale el espacio a todo el ancho. Puede llevar un título más grande, un resumen breve y la expansión ligada al scroll sin que los demás proyectos parezcan secundarios.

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

El protagonista queda fuera de la cuadrícula porque tiene otro trabajo: anclar la sección. La cuadrícula inferior se encarga de la comparación.

## Deja que el bento haga el resto

Un grid bento sigue siendo CSS grid, pero las baldosas son compactas y visuales. Mantén cada una centrada en lo esencial: una portada distintiva, un índice, el nombre del proyecto y una línea corta de metadatos.

```css
.work-bento {
  display: grid;
  gap: clamp(1rem, 2vw, 1.5rem);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
}
```

En pantallas estrechas las baldosas se apilan. En escritorio se colocan lado a lado y dejan que la tarjeta destacada conserve la parte alta de la jerarquía.

## Varía las portadas, no el marco

Los layouts bento se vuelven ruidosos rápido si cada baldosa tiene su propio borde, insignia y estilo de botón. Usa un único componente de portada con un grupo pequeño de variantes generadas —papel, tinta, señal y contorno— y rota esas variantes por índice.

```typescript
const variant = computed(() => String(props.index % 4))
```

La variación llama la atención sin añadir reglas visuales nuevas. El marco de la tarjeta se mantiene coherente, lo que hace que la cuadrícula se sienta como un sistema y no como una colección de casos aislados.

## Mantén el DOM honesto

Cada baldosa debe tener un enlace principal, un encabezado claro y un nombre accesible. Evita anidar elementos interactivos dentro de la portada clicable: usa un único `NuxtLink` alrededor del contenido de la baldosa y un `aria-label` que nombre el proyecto.

Un grid bento no consiste en meter más cajas en la pantalla. Consiste en dar el foco a una cosa y dejar que el resto sea fácil de escanear.
