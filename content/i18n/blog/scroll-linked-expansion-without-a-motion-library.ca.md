---
locale: ca
slug: scroll-linked-expansion-without-a-motion-library
title: 'Expansió lligada al scroll sense llibreria d’animació'
date: '2026-02-12'
readingTime: '5 min de lectura'
description: 'Fer servir una tasca de scroll, una propietat CSS i clip-path per obrir una targeta destacada d’un extrem a l’altre.'
tags: ['css', 'nuxt', 'animation', 'typescript']
cover: '/img/blog/scroll-linked-expansion.svg'
coverAlt: 'Un marc de targeta arrodonit que s’obre fins a ocupar tota l’amplada mentre avança un marcador de scroll'
pinned: false
draft: false
---

# Expansió lligada al scroll sense llibreria d’animació

Una targeta destacada que comença alineada amb la pàgina i s’obre a tota l’amplada en fer scroll sembla cara. En la pràctica només necessita tres peces petites: un embolcall amb un valor de progrés, un `clip-path` mogut per aquest valor i una drecera per a qui prefereix menys moviment.

## Comença amb una caixa a tota l’amplada

`clip-path` només pot retallar el que ja és dins de la caixa de l’element. Si la targeta viu dins d’un contenidor estret, mai no podrà expandir-se més enllà d’aquest contenidor.

Col·loca l’embolcall que s’expandeix directament dins d’una secció d’amplada completa i deixa que la targeta interior l’ompli. El marge inicial el crea `clip-path`, no els marges CSS.

```html
<section class="section">
  <div class="scroll-expand" data-expand>
    <article class="stack-card">…</article>
  </div>
</section>
```

## Mou una sola propietat personalitzada

L’únic JavaScript necessari és una tasca de scroll que converteix la posició de l’element en un valor entre `0` i `1`. No hi ha bucle d’animació: quan canvia el valor, CSS fa la resta.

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

Agrupa les lectures i escriptures en un únic callback de `requestAnimationFrame` perquè diversos blocs que s’expandeixen a la mateixa pàgina no competeixin pel fil del scroll.

## Retalla en lloc d’animar el layout

Animar `width` o els marges horitzontals obliga el navegador a recalcular el layout a cada fotograma. `clip-path` deixa la caixa intacta i només canvia el que es pinta.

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

Amb `--p: 0` la targeta coincideix amb l’amplada de la pàgina i conserva les cantonades arrodonides. Amb `--p: 1` el retall i el radi arriben a zero i la targeta ocupa els dos costats del viewport.

## Mantén el contingut alineat mentre s’obre el marc

Retallar un element a tota l’amplada també retalla el que estigui enganxat a les seves vores. Dona a la capa interior un padding que segueixi la mateixa corba perquè el títol es mantingui dins de la targeta visible al principi i acabi al marge de la pàgina quan està completament oberta.

```css
.scroll-expand .stack-overlay {
  padding-inline: calc(
    var(--edge) + (1 - var(--p)) * clamp(0.75rem, 2vw, 2rem)
  );
}
```

La portada continua ocupant tota la caixa, així que el visual s’expandeix amb suavitat mentre el text no queda tallat mai.

## Fes que l’estat estàtic sigui l’estat final

Defineix `--p: 1` en CSS i tracta l’animació com una millora. Si JavaScript falla o el navegador no suporta la propietat, la targeta es mostra completament expandida. Amb `prefers-reduced-motion: reduce`, salta la tasca de scroll i elimina `clip-path` del tot.

Així l’efecte es pot reutilitzar en diversos projectes: el component no sap res de projectes i el full d’estils només necessita un embolcall, un valor de progrés i una caixa retallada.
