---
title: Rediseñar el editor en el que los ingenieros de campo realmente confían
description: Reducir el tiempo medio de informe de 11 minutos a 4 reconstruyendo el editor de notas en torno a la sincronización offline-first, no añadiendo funciones encima.
client: Fieldnote
year: 2025
role: Diseñador de producto principal
timeline: 14 semanas
team: 2 ingenieros, 1 PM
readingTime: 6
tags:
  - Diseño de producto
  - Operaciones de campo
  - Offline-first
cover: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1400'
testimonial:
  quote: Nadie en el equipo piensa ya en el editor, que es exactamente la idea. Simplemente funciona, incluso sin cobertura.
  author: Marcus Boyle, Engineering Lead en Fieldnote
results:
  - value: 4 min
    label: Tiempo medio de informe, antes 11
  - value: 92%
    label: Adopción en campo en un trimestre
  - value: '0'
    label: Informes perdidos por conexiones caídas desde el lanzamiento
---

## El problema

Los ingenieros de Fieldnote rellenan informes de inspección desde sitios con cobertura irregular: la base de un aerogenerador, la sala de máquinas de un sótano, la cabina de un camión entre paradas. El editor existente sincronizaba en cada pulsación, así que una conexión caída no solo pausaba el guardado, lo descartaba en silencio. Los tickets de soporte preguntando "¿dónde está mi informe?" superaban a todas las demás categorías juntas.

## Lo que probamos primero

El arreglo obvio era una cola de reintentos más larga y un indicador de "guardando…" que fuera honesto sobre el estado de la conexión. Se lanzó en una semana y empeoró el problema: los ingenieros miraban un spinner que no se resolvía nunca y acababan cerrando la pestaña igual. El editor tenía que dejar de tratar la red como una dependencia, no mejorar su forma de disculparse por ella.

## La reconstrucción

Ahora cada informe se escribe primero en almacenamiento local y se sincroniza en segundo plano cuando hay conexión, sin que la interfaz se bloquee nunca. Los conflictos —dos ingenieros editando el mismo informe tras un corte de señal— se resuelven con una fusión a nivel de campo y una revisión manual solo cuando el mismo campo cambió en ambos lados, algo que resultó ser lo bastante raro como para no necesitar resolución por adelantado.

## El resultado

Tres meses después del lanzamiento, el tiempo medio de informe había bajado de 11 minutos a 4, y la adopción en las cuadrillas de campo que habían vuelto en silencio al papel se recuperó del todo. Desde entonces no se ha perdido ningún informe por una conexión caída.
