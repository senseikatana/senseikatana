---
locale: ca
slug: hexagonal-architecture-with-nuxt-4
title: Arquitectura hexagonal amb Nuxt 4
date: '2025-09-01'
readingTime: 2 min de lectura
description: Com aplicar els principis de Clean Architecture i Arquitectura Hexagonal
  en un projecte real de Nuxt 4.
tags:
- architecture
- nuxt
- clean-architecture
- typescript
cover: '/img/blog/hexagonal-architecture.svg'
coverAlt: "Retícula hexagonal amb un nucli de domini destacat i adaptadors connectats"
pinned: false
draft: false
---

# Arquitectura hexagonal amb Nuxt 4

L’arquitectura hexagonal (també coneguda com a "Ports i Adaptadors") és un patró que separa la lògica de negoci de la infraestructura. En aquest article mostraré com aplicar aquests principis en un projecte Nuxt 4.

## El problema

Quan construïm aplicacions web, és habitual acoblar la lògica de negoci directament al framework. Això fa que el codi sigui difícil de provar, mantenir i evolucionar.

```typescript
// Anti-pattern: logic coupled to the component
const { data } = await useFetch('/api/products');
const filtered = data.value.filter((p) => p.price > 100);
```

## La solució

L’arquitectura hexagonal proposa tres capes:

1. **Domini**: entitats pures i regles de negoci
2. **Aplicació**: casos d’ús que orquestren el domini
3. **Infraestructura**: framework, base de dades, APIs externes

### Estructura a Nuxt 4

```
src/
├── domain/
│   ├── entities/
│   │   └── Product.ts
│   └── repositories/
│       └── ProductRepository.ts
├── application/
│   └── use-cases/
│       └── GetFeaturedProducts.ts
└── infrastructure/
    ├── repositories/
    │   └── PrismaProductRepository.ts
    └── server/
        └── api/
            └── products/
                └── index.get.ts
```

### Entitat de domini

```typescript
// domain/entities/Product.ts
export class Product {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly price: number,
    public readonly featured: boolean = false,
  ) {}

  isExpensive(): boolean {
    return this.price > 100;
  }
}
```

### Port (interfície de repositori)

```typescript
// domain/repositories/ProductRepository.ts
export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findFeatured(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
}
```

### Cas d’ús

```typescript
// application/use-cases/GetFeaturedProducts.ts
export class GetFeaturedProducts {
  constructor(private repository: ProductRepository) {}

  async execute(): Promise<Product[]> {
    return this.repository.findFeatured();
  }
}
```

### Adaptador (implementació)

```typescript
// infrastructure/repositories/PrismaProductRepository.ts
export class PrismaProductRepository implements ProductRepository {
  constructor(private prisma: PrismaClient) {}

  async findFeatured(): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: { featured: true },
    });
    return products.map((p) => new Product(p.id, p.name, p.price, p.featured));
  }
}
```

## Beneficis

- **Testejable**: pots mockejar el repositori fàcilment
- **Independent del framework**: la lògica de negoci no depèn de Nuxt
- **Flexible**: canviar de base de dades és només canviar l’adaptador
- **Mantenible**: cada capa té una responsabilitat clara

## Conclusió

No cal aplicar arquitectura hexagonal a tot arreu. Comença pels mòduls crítics i amplia des d’allà. La clau és separar la lògica de negoci de la infraestructura.

Al proper article parlaré de com provar aquesta arquitectura amb Vitest.
