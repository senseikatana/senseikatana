---
locale: ca
slug: katanakit-js
title: KatanaKit JS
summary: Toolkit de serveis en TypeScript agnòstic de framework, basat en arquitectura
  hexagonal, amb resultats segurs i exportacions d’adaptadors per subruta.
description: Toolkit de serveis en TypeScript agnòstic de framework, basat en arquitectura
  hexagonal, amb resultats segurs i exportacions d’adaptadors per subruta.
tags:
- typescript
- bun
- architecture
- open source
- npm
liveUrl: 'https://www.npmjs.com/package/katanakit-js'
sourceUrl: https://github.com/senseikatana/katanakit-js
year: '2026'
role: Autor i mantenedor
client: Codi obert · KatanaKit
category: KatanaKit
disciplines: ['Open source']
sortOrder: 7
featured: false
results:
  - label: 'Exports de subruta'
    value: '4'
  - label: 'Documents ADR'
    value: '3'
shots: []
---

## Context

KatanaKit JS és un toolkit de serveis en TypeScript agnòstic de framework. Dona a les aplicacions un nucli petit amb límits clars en lloc d’un altre embolcall al voltant d’un framework. El nucli no depèn de res: les regles de domini i els casos d’ús exposen ports, i els adaptadors viuen darrere d’exportacions per subruta.

## Instal·lació

El paquet es publica a npm i només distribueix ESM. El nucli no té dependències de framework, així que s’instal·la net tant en un build de servidor com en un bundle de navegador.

```bash
bun add katanakit-js
```

## Primers passos

Declara l’API una vegada, crida-la i decideix sobre el resultat. No hi ha res que llenciara excepcions per una fallida prevista.

```ts
import { defineApiConfig, onGet } from "katanakit-js";

// 1. Declara l’API una vegada, a nivell de mòdul.
defineApiConfig({
  pokeapi: {
    baseUri: "https://pokeapi.co/api/v2",
    endpoints: { pokemonById: "/pokemon/:id/" },
  },
});

// 2. Crida-la. Els paràmetres de ruta estan tipats pel nom de l’endpoint.
const result = await onGet<{ name: string }>("pokeapi", "pokemonById", {
  params: { id: 25 },
});

// 3. Decideix. `result.ok` estreta la unió per tu.
if (result.ok) {
  console.log(result.data.name); // "pikachu"
} else {
  console.error(result.error.message);
}
```

### Resultats segurs

És la convenció que segueix tot el toolkit. Una operació que pot fallar retorna una unió discriminada en lloc de llançar, de manera que la part interessant del codi mai és el `try`/`catch` al voltant d’una crida de xarxa.

```ts
type SafeResult<T, E> =
  | { data: T;    error: null; ok: true  }
  | { data: null; error: E;   ok: false };
```

`ok: false` vol dir *la crida ha fallat*. `data: null` amb `ok: true` vol dir *ha funcionat i la resposta és legítimament res*: un registre que no existeix no és un error, i mai es confonen els dos casos.

### Validar a la frontera

Analitzar una càrrega no confiable és l’única cosa que val la pena fer sempre. Converteix una sorpresa en temps d’execució en un error de compilació.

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
  parsed.data.types[0]?.type.name; // tipat del tot
} else {
  console.error(parsed.error.message);
}
```

## Arquitectura

El nucli és hexagonal: les regles de domini i els casos d’ús depenen de ports, mai del client HTTP, la base de dades o el framework. Els adaptadors implementen aquests ports i viuen darrere de la seva pròpia entrada.

```ts
// Només el client HTTP: sense logger, sense auth, sense DOM.
import { onGet } from "katanakit-js/http";
```

- Nucli hexagonal amb ports i adaptadors.
- Resultats segurs per a operacions que poden fallar.
- Exportacions d’adaptadors per subruta per mantenir els bundles petits.
- Registres de decisions d’arquitectura versionats amb el codi.
- Documentació com a codi, generada al costat del paquet.

## Què vaig aprendre

Un toolkit es guanya el seu lloc quan fa que el camí avorrit sigui el fàcil. Els límits explícits i els errors previsibles importen més que les abstraccions enginyoses.
