---
locale: ca
slug: bento-grids-with-clear-hierarchy
title: 'Grids bento amb jerarquia clara'
date: '2026-03-18'
readingTime: '4 min de lectura'
description: 'Per què una targeta destacada i un grid bento compacte funcionen millor que tres projectes iguals competint per l’atenció.'
tags: ['css', 'design', 'tailwind', 'nuxt']
cover: '/img/blog/bento-hierarchy.svg'
coverAlt: 'Un panell gran de projecte destacat sobre dues peces bento més petites en una quadrícula fosca'
pinned: false
draft: false
---

# Grids bento amb jerarquia clara

Tres targetes iguals queden endreçades en un fitxer de disseny i planes en una pàgina real. Quan tot té la mateixa mida, l’ull no té un punt d’entrada i la secció es llegeix com una llista d’enllaços en lloc d’una selecció cuidada.

## El parany de les targetes iguals

Les targetes iguals són fàcils de generar: un bucle, una quadrícula i el mateix aspecte. El problema és que no transmeten cap opinió. Si tots els projectes estan destacats, cap no ho està.

Qui visita un portfolio busca primer un senyal fort abans de comparar detalls. Donar al primer projecte la seva pròpia escala i pes visual respon aquesta primera pregunta de seguida.

## Tria un únic protagonista

Escull un projecte destacat i dona-li l’espai a tota l’amplada. Pot portar un títol més gran, un resum breu i l’expansió lligada al scroll sense que els altres projectes semblin secundaris.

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

El protagonista queda fora de la quadrícula perquè té una altra feina: ancorar la secció. La quadrícula inferior s’encarrega de la comparació.

## Deixa que el bento faci la resta

Un grid bento continua sent CSS grid, però les peces són compactes i visuals. Mantén cada una centrada en l’essencial: una portada distintiva, un índex, el nom del projecte i una línia curta de metadades.

```css
.work-bento {
  display: grid;
  gap: clamp(1rem, 2vw, 1.5rem);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
}
```

En pantalles estretes les peces s’apilen. En escriptori es col·loquen costat a costat i deixen que la targeta destacada conservi la part alta de la jerarquia.

## Varia les portades, no el marc

Els layouts bento es tornen sorollosos ràpid si cada peça té la seva pròpia vora, insígnia i estil de botó. Fes servir un únic component de portada amb un grup petit de variants generades —paper, tinta, senyal i contorn— i rota aquestes variants per índex.

```typescript
const variant = computed(() => String(props.index % 4))
```

La variació crida l’atenció sense afegir regles visuals noves. El marc de la targeta es manté coherent, cosa que fa que la quadrícula se senti com un sistema i no com una col·lecció de casos aïllats.

## Mantén el DOM honest

Cada peça ha de tenir un enllaç principal, un encapçalament clar i un nom accessible. Evita niar elements interactius dins de la portada clicable: fes servir un únic `NuxtLink` al voltant del contingut de la peça i un `aria-label` que nomeni el projecte.

Un grid bento no consisteix a ficar més caixes a la pantalla. Consisteix a donar el focus a una cosa i deixar que la resta sigui fàcil d’escanejar.
