---
locale: es
slug: hueplay
title: Hueplay
summary: Herramienta interactiva para entender la diferencia entre HSL y OKLCH.
description: Herramienta interactiva para entender la diferencia entre HSL y OKLCH.
tags:
- typescript
- color
- tooling
- open source
liveUrl: ''
sourceUrl: https://github.com/senseikatana/hueplay
year: '2026'
role: Desarrollo
client: Código abierto · herramienta personal
category: herramienta personal
disciplines: ['Tool', 'Open source']
sortOrder: 8
featured: false
results:
  - label: 'Modelos de color'
    value: '2'
shots: []
---

## Contexto

Los tokens de color son más fáciles de mantener cuando el modelo coincide con la percepción. HSL se entiende en todas partes; OKLCH es más uniforme a nivel perceptivo. Hueplay existe para hacer visible la diferencia entre ambos.

## Decisión

Mostrar las dos representaciones a la vez y dejar que el propio color sea el control. La lección útil es ver qué valor se mantiene estable y cuál se desvía cuando cambia la luminosidad.

## Detalles técnicos

- Implementación en TypeScript.
- Comparación interactiva entre HSL y OKLCH.
- Construido como compañero open source para el trabajo con tokens de diseño.

## Qué aprendí

Los sistemas de color se explican mejor con un deslizador que con un párrafo.
