---
locale: es
slug: hexagonal-architecture-with-nuxt-4
title: Arquitectura hexagonal con Nuxt 4
date: '2025-09-01'
readingTime: 2 min de lectura
description: Cómo aplicar los principios de Clean Architecture y Arquitectura Hexagonal
  en un proyecto real de Nuxt 4.
tags:
- architecture
- nuxt
- clean-architecture
- typescript
cover: '/img/blog/hexagonal-architecture.svg'
coverAlt: "Retícula hexagonal con un núcleo de dominio destacado y adaptadores conectados"
pinned: false
draft: false
---

# Arquitectura hexagonal con Nuxt 4

La arquitectura hexagonal (también conocida como "Puertos y Adaptadores") es un patrón que separa la lógica de negocio de la infraestructura. En este artículo mostraré cómo aplicar estos principios en un proyecto Nuxt 4.

## El problema

Cuando construimos aplicaciones web, es habitual acoplar la lógica de negocio directamente al framework. Esto hace que el código sea difícil de probar, mantener y evolucionar.

```typescript
// Anti-pattern: logic coupled to the component
const { data } = await useFetch('/api/products');
const filtered = data.value.filter((p) => p.price > 100);
```

## La solución

La arquitectura hexagonal propone tres capas:

1. **Dominio**: entidades puras y reglas de negocio
2. **Aplicación**: casos de uso que orquestan el dominio
3. **Infraestructura**: framework, base de datos, APIs externas

### Estructura en Nuxt 4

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

### Entidad de dominio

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

### Puerto (interfaz de repositorio)

```typescript
// domain/repositories/ProductRepository.ts
export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findFeatured(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
}
```

### Caso de uso

```typescript
// application/use-cases/GetFeaturedProducts.ts
export class GetFeaturedProducts {
  constructor(private repository: ProductRepository) {}

  async execute(): Promise<Product[]> {
    return this.repository.findFeatured();
  }
}
```

### Adaptador (implementación)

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

## Beneficios

- **Testeable**: puedes mockear el repositorio fácilmente
- **Independiente del framework**: la lógica de negocio no depende de Nuxt
- **Flexible**: cambiar de base de datos es solo cambiar el adaptador
- **Mantenible**: cada capa tiene una responsabilidad clara

## Conclusión

No hace falta aplicar arquitectura hexagonal en todas partes. Empieza por los módulos críticos y amplía desde ahí. La clave es separar la lógica de negocio de la infraestructura.

En el próximo artículo hablaré de cómo probar esta arquitectura con Vitest.
