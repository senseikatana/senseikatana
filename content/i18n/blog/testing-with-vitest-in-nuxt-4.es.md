---
locale: es
slug: testing-with-vitest-in-nuxt-4
title: Pruebas con Vitest en Nuxt 4
date: '2025-08-15'
readingTime: 3 min de lectura
description: Guía completa para escribir pruebas unitarias y de integración en proyectos
  Nuxt 4 usando Vitest.
tags:
- testing
- vitest
- nuxt
- typescript
cover: '/img/blog/testing-vitest.svg'
coverAlt: "Informe de pruebas en estilo terminal con checks superados y una gran marca de verificación"
pinned: false
draft: false
---

# Pruebas con Vitest en Nuxt 4

Las pruebas no son opcionales, son una necesidad. En este artículo mostraré cómo configurar y escribir pruebas efectivas en un proyecto Nuxt 4 usando Vitest.

## ¿Por qué Vitest?

Vitest es el framework de pruebas recomendado para proyectos Vite/Nuxt:

- **Velocidad**: ejecuta las pruebas en milisegundos usando el transformador de Vite
- **Compatible con Jest**: misma API, migración directa
- **TypeScript nativo**: sin configuración extra
- **Cobertura integrada**: con c8 o istanbul

## Configuración

```bash
bun add -D vitest @vue/test-utils happy-dom
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom',
  },
});
```

## Probar composables

```typescript
// composables/__tests__/useSlugify.test.ts
import { describe, it, expect } from 'vitest';
import { useSlugify } from 'katanakit-js';

describe('useSlugify', () => {
  it('converts text to a slug', () => {
    expect(useSlugify('Hello World')).toBe('hello-world');
  });

  it('handles special characters', () => {
    expect(useSlugify('Nuxt 4 from Scratch')).toBe('nuxt-4-from-scratch');
  });
});
```

## Probar stores de Pinia

```typescript
// stores/__tests__/cart.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useCartStore } from '../cart';

describe('Cart Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('adds items to the cart', () => {
    const cart = useCartStore();
    const product = {
      slug: 'test',
      name: 'Test',
      price: 10,
      id: '1',
      currency: 'USD',
      image: '',
      category: '',
      stripePriceId: '',
      featured: false,
    };

    cart.addItem(product);

    expect(cart.items).toHaveLength(1);
    expect(cart.totalItems).toBe(1);
  });

  it('calculates the total correctly', () => {
    const cart = useCartStore();

    cart.addItem({
      slug: 'a',
      name: 'A',
      price: 10,
      id: '1',
      currency: 'USD',
      image: '',
      category: '',
      stripePriceId: '',
      featured: false,
    });
    cart.addItem({
      slug: 'b',
      name: 'B',
      price: 20,
      id: '2',
      currency: 'USD',
      image: '',
      category: '',
      stripePriceId: '',
      featured: false,
    });

    expect(cart.totalPrice).toBe(30);
  });
});
```

## Probar componentes

```typescript
// components/__tests__/CartSlideover.test.ts
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import CartSlideover from '../CartSlideover.vue';

describe('CartSlideover', () => {
  it('renders the empty cart message', () => {
    const wrapper = mount(CartSlideover);
    expect(wrapper.text()).toContain('Your cart is empty');
  });
});
```

## Ejecutar las pruebas

```bash
bun run test          # Run all tests
bun run test --watch  # Watch mode
bun run test --coverage  # With coverage
```

## Consejos

1. **Prueba el comportamiento, no la implementación**: no pruebes métodos privados
2. **Usa factorías**: crea factorías para datos de prueba repetitivos
3. **Mockea el exterior**: simula APIs y bases de datos externas
4. **Pruebas rápidas**: si una prueba tarda más de un segundo, revísala

## Conclusión

Las pruebas son una inversión que compensa con cada cambio de código. Empieza por las pruebas críticas (stores, composables, lógica de negocio) y amplía desde ahí.

En el próximo artículo hablaré de cómo desplegar Nuxt 4 en producción.
