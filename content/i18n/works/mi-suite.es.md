---
locale: es
slug: mi-suite
title: Mi Suite
summary: 'Espacio privado de herramientas de IA para negocios: un acceso, un panel y cada herramienta en su sitio.'
description: 'Espacio privado de herramientas de IA para negocios: un acceso, un panel y cada herramienta en su sitio.'
tags:
- astro
- typescript
- cloudflare
- ai tools
liveUrl: https://suite.senseikatana.com
sourceUrl: ''
year: '2026'
role: Diseño e implementación fullstack
client: Suite de herramientas de IA
category: Herramientas de IA / aplicación web
disciplines: ['Web app']
sortOrder: 1
featured: true
results:
  - label: 'Herramientas en la suite'
    value: '6'
  - label: 'Puerta de acceso'
    value: '1'
sections:
- title: el encargo
  body: Un único punto de entrada para un conjunto creciente de herramientas de IA pensadas para negocios, con un espacio privado tras el inicio de sesión.
- title: el reto
  body: Mantener la suite coherente a medida que se añaden herramientas, sin convertir la entrada en una lista dispersa de enlaces.
- title: el enfoque
  body: Un front end en Astro con panel protegido por login y una estructura compartida, para que cada herramienta viva dentro del mismo sistema visual y de interacción.
- title: el resultado
  body: "Mi Suite está en producción en suite.senseikatana.com: la raíz lleva al login y el espacio de trabajo se abre después."
shots: []
---

## Contexto

Mi Suite reúne un conjunto creciente de herramientas de IA para negocios en un único espacio privado. La raíz del dominio lleva al inicio de sesión; todo lo demás vive detrás.

## Decisión

Tratar la suite como un solo producto y no como un directorio de experimentos: navegación compartida, un lenguaje visual y un único flujo de acceso, para que cada herramienta nueva no empiece de cero.

## Detalles técnicos

- Front end en Astro construido y desplegado para producción.
- Espacio de trabajo con acceso protegido y diseño de panel compartido.
- En producción en [suite.senseikatana.com](https://suite.senseikatana.com).

## Qué aprendí

Una suite es sobre todo consistencia. Cuantas más herramientas reúne, más importante es que el marco común no estorbe.
