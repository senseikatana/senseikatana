---
locale: ca
slug: hueplay
title: Hueplay
summary: Eina interactiva per entendre la diferència entre HSL i OKLCH.
description: Eina interactiva per entendre la diferència entre HSL i OKLCH.
tags:
- typescript
- color
- tooling
- open source
liveUrl: ''
sourceUrl: https://github.com/senseikatana/hueplay
year: '2026'
role: Desenvolupament
client: Codi obert · eina personal
category: eina personal
disciplines: ['Tool', 'Open source']
sortOrder: 8
featured: false
results:
  - label: 'Models de color'
    value: '2'
sections:
- title: el repte
  body: HSL és familiar però perceptivament desigual, mentre que OKLCH és més coherent
    però costa raonar-hi quan véns de valors HSL.
- title: l’enfocament
  body: Un pati de proves interactiu que posa tots dos models de color costat a costat
    perquè moguis un color i vegis com canvien els números i el resultat percebut.
- title: el resultat
  body: Una eina petita perquè dissenyadors i desenvolupadors comparin HSL i OKLCH
    a la pràctica en lloc de llegir definicions.
shots: []
---

## Context

Els tokens de color són més fàcils de mantenir quan el model coincideix amb la percepció. HSL s’entén a tot arreu; OKLCH és més uniforme a nivell perceptiu. Hueplay existeix per fer visible la diferència entre tots dos.

## Decisió

Mostrar les dues representacions alhora i deixar que el propi color sigui el control. La lliçó útil és veure quin valor es manté estable i quin es desvia quan canvia la lluminositat.

## Detalls tècnics

- Implementació en TypeScript.
- Comparació interactiva entre HSL i OKLCH.
- Construït com a company open source per a la feina amb tokens de disseny.

## Què vaig aprendre

Els sistemes de color s’expliquen millor amb un lliscador que amb un paràgraf.
