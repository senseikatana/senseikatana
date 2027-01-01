---
locale: es
slug: katanakit-js
title: KatanaKit JS
summary: Toolkit de servicios en TypeScript agnóstico de framework, basado en arquitectura
  hexagonal, con resultados seguros y exportaciones de adaptadores por subruta.
description: Toolkit de servicios en TypeScript agnóstico de framework, basado en
  arquitectura hexagonal, con resultados seguros y exportaciones de adaptadores por
  subruta.
tags:
- typescript
- bun
- architecture
- open source
- npm
liveUrl: 'https://www.npmjs.com/package/katanakit-js'
sourceUrl: https://github.com/senseikatana/katanakit-js
year: '2026'
role: Autor y mantenedor
client: Código abierto · KatanaKit
category: KatanaKit
disciplines: ['Open source']
sortOrder: 7
featured: false
results:
  - label: 'Exports de subruta'
    value: '4'
  - label: 'Documentos ADR'
    value: '3'
shots: []
---

## Contexto

KatanaKit JS es un toolkit de servicios en TypeScript agnóstico de framework. Da a las aplicaciones un núcleo pequeño con límites claros en lugar de otro envoltorio alrededor de un framework. El núcleo no depende de nada: las reglas de dominio y los casos de uso exponen puertos, y los adaptadores viven detrás de exportaciones por subruta.

## Instalación

El paquete se publica en npm y solo distribution ESM. El núcleo no tiene dependencias de framework, así que se instala limpio tanto en un build de servidor como en un bundle de navegador.

```bash
bun add katanakit-js
```

## Primeros pasos

Declara la API una vez, llámala y decide sobre el resultado. Nada lanza excepciones por un fallo previsto.

```ts
import { defineApiConfig, onGet } from "katanakit-js";

// 1. Declara la API una vez, a nivel de módulo.
defineApiConfig({
  pokeapi: {
    baseUri: "https://pokeapi.co/api/v2",
    endpoints: { pokemonById: "/pokemon/:id/" },
  },
});

// 2. Llámala. Los parámetros de ruta están tipados por el nombre del endpoint.
const result = await onGet<{ name: string }>("pokeapi", "pokemonById", {
  params: { id: 25 },
});

// 3. Decide. `result.ok` estrecha la unión por ti.
if (result.ok) {
  console.log(result.data.name); // "pikachu"
} else {
  console.error(result.error.message);
}
```

### Resultados seguros

Es la convención que sigue todo el toolkit. Una operación que puede fallar devuelve una unión discriminada en lugar de lanzar, así que la parte interesante del código nunca es el `try`/`catch` alrededor de una llamada de red.

```ts
type SafeResult<T, E> =
  | { data: T;    error: null; ok: true  }
  | { data: null; error: E;   ok: false };
```

`ok: false` significa *la llamada falló*. `data: null` con `ok: true` significa *funcionó y la respuesta es legítimamente nada*: un registro que no existe no es un error, y nunca se confunden los dos casos.

### Validar en la frontera

Analizar una carga no confiable es lo único que merece la pena hacer siempre. Convierte una sorpresa en tiempo de ejecución en un error de compilación.

```ts
import { onValidate } from "katanakit-js";
import { z } from "zod";

const Pokemon = z.object({
  id: z.number(),
  name: z.string(),
  types: z.array(z.object({ type: z.object({ name: z.string() }) })),
});

const parsed = onValidate(Pokemon, await result.data);

if (parsed.ok) {
  parsed.data.types[0]?.type.name; // tipado por completo
} else {
  console.error(parsed.error.message);
}
```

## Arquitectura

El núcleo es hexagonal: las reglas de dominio y los casos de uso dependen de puertos, nunca del cliente HTTP, la base de datos o el framework. Los adaptadores implementan esos puertos y viven detrás de su propia entrada.

```ts
// Solo el cliente HTTP: sin logger, sin auth, sin DOM.
import { onGet } from "katanakit-js/http";
```

- Núcleo hexagonal con puertos y adaptadores.
- Resultados seguros para operaciones que pueden fallar.
- Exportaciones de adaptadores por subruta para mantener los bundles pequeños.
- Registros de decisiones de arquitectura versionados con el código.
- Documentación como código, generada junto al paquete.

## Qué aprendí

Un toolkit se gana su sitio cuando hace que el camino aburrido sea el fácil. Los límites explícitos y los errores predecibles importan más que las abstracciones ingeniosas.
