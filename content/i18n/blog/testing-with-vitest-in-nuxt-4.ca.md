---
locale: ca
slug: testing-with-vitest-in-nuxt-4
title: Proves amb Vitest a Nuxt 4
date: '2025-08-15'
readingTime: 3 min de lectura
description: Guia completa per escriure proves unitàries i d’integració en projectes
  Nuxt 4 fent servir Vitest.
tags:
- testing
- vitest
- nuxt
- typescript
cover: '/img/blog/testing-vitest.svg'
coverAlt: "Informe de proves en estil terminal amb checks superats i una gran marca de verificació"
pinned: false
draft: false
---

# Proves amb Vitest a Nuxt 4

Les proves no són opcionals, són una necessitat. En aquest article mostraré com configurar i escriure proves efectives en un projecte Nuxt 4 fent servir Vitest.

## Per què Vitest?

Vitest és el framework de proves recomanat per a projectes Vite/Nuxt:

- **Velocitat**: executa les proves en mil·lisegons fent servir el transformador de Vite
- **Compatible amb Jest**: mateixa API, migració directa
- **TypeScript natiu**: sense configuració extra
- **Cobertura integrada**: amb c8 o istanbul

## Configuració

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

## Provar composables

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

## Provar stores de Pinia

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

## Provar components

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

## Executar les proves

```bash
bun run test          # Run all tests
bun run test --watch  # Watch mode
bun run test --coverage  # With coverage
```

## Consells

1. **Prova el comportament, no la implementació**: no provis mètodes privats
2. **Fes servir factoríes**: crea factoríes per a dades de prova repetitives
3. **Mockeja l’exterior**: simula APIs i bases de dades externes
4. **Proves ràpides**: si una prova triga més d’un segon, revisa-la

## Conclusió

Les proves són una inversió que compensa amb cada canvi de codi. Comença per les proves crítiques (stores, composables, lògica de negoci) i amplia des d’allà.

Al proper article parlaré de com desplegar Nuxt 4 en producció.
