---
locale: es
slug: numplate
title: NumPlate
summary: 'Calculadora de numerología de matrículas españolas: escribe una matrícula (4 números + 3 letras) y descubre su número de un vistazo.'
description: 'Calculadora de numerología de matrículas españolas: escribe una matrícula (4 números + 3 letras) y descubre su número de un vistazo.'
tags:
- astro
- typescript
- cloudflare
- calculator
liveUrl: https://numplate.senseikatana.com
sourceUrl: https://github.com/senseikatana/numplate
year: '2026'
role: Desarrollo
client: Calculadora de matrículas
category: Proyecto personal / herramienta
disciplines: ['Web app', 'Tool']
sortOrder: 3
featured: true
results:
  - label: 'Entradas'
    value: '1'
  - label: 'Tiempo de resultado'
    value: '<1s'
sections:
- title: el encargo
  body: Una calculadora sencilla para leer el número de una matrícula española a partir de sus cuatro números y tres letras.
- title: el reto
  body: Convertir una idea lúdica en una herramienta clara y rápida, sin añadir más interfaz de la necesaria.
- title: el enfoque
  body: Un modelo de dominio pequeño, una entrada directa y un resultado legible de un vistazo.
- title: el resultado
  body: NumPlate está en producción en numplate.senseikatana.com y publicada como código abierto en GitHub.
shots: []
---

## Contexto

NumPlate es una calculadora de numerología para matrículas españolas: entran cuatro números y tres letras, y sale el número de la matrícula.

## Decisión

Mantener el alcance estrecho, el modelo de dominio explícito y la interfaz directa. Los proyectos paralelos son un buen sitio para probar si una idea pequeña puede seguir siendo pequeña.

## Detalles técnicos

- Front end en Astro construido y desplegado para producción.
- Implementación en TypeScript, código abierto en GitHub.
- En producción en [numplate.senseikatana.com](https://numplate.senseikatana.com).

## Qué aprendí

Las herramientas más rápidas son las que piden una sola cosa y responden al momento.
