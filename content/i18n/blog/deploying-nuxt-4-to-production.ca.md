---
locale: ca
slug: deploying-nuxt-4-to-production
title: Desplegar Nuxt 4 en producció
date: '2025-07-20'
readingTime: 2 min de lectura
description: Guia pas a pas per desplegar una aplicació Nuxt 4 a Vercel, Railway o
  un VPS amb Docker.
tags:
- deployment
- nuxt
- docker
- vercel
- devops
cover: '/img/blog/deploying-nuxt.svg'
coverAlt: "Pipeline de desplegament que connecta un build amb Vercel, Railway i Docker"
pinned: false
draft: false
---

# Desplegar Nuxt 4 en producció

Construir una aplicació és només la meitat de la feina. Desplegar-la correctament és el que separa un projecte professional d’un d’amateur.

## Opcions de desplegament

### 1. Vercel (recomanat per començar)

Vercel té suport natiu per a Nuxt. És l’opció més senzilla:

```bash
# Install the CLI
npm i -g vercel

# Deploy
vercel
```

Configuració a `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  nitro: {
    preset: 'vercel',
  },
});
```

### 2. Railway

Railway és excel·lent per a aplicacions amb backend:

```toml
# railway.toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "node .output/server/index.mjs"
```

### 3. Docker (VPS)

Per tenir control total, Docker és la millor opció:

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .
RUN bun run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

```yaml
# docker-compose.yml
services:
  app:
    build: .
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

## Variables d’entorn

No escriguis mai secrets al codi:

```bash
# .env.production
STRIPE_SECRET_KEY=sk_live_xxx
DATABASE_URL=postgresql://...
SITE_URL=https://senseikatana.com
```

## Llista de comprovació del desplegament

- [ ] Variables d’entorn configurades
- [ ] Build sense errors (`bun run build`)
- [ ] Proves passant (`bun run test`)
- [ ] Lint net (`bun run lint`)
- [ ] Metaetiquetes SEO configurades
- [ ] Sitemap generat
- [ ] Analítica configurada
- [ ] Seguiment d’errors (Sentry, etc.)
- [ ] SSL/HTTPS actiu
- [ ] Redireccions de domini configurades

## Monitorització

Un cop en producció cal monitoritzar:

1. **Disponibilitat**: UptimeRobot, Better Stack
2. **Errors**: Sentry, LogRocket
3. **Rendiment**: Vercel Analytics, Web Vitals
4. **Logs**: Railway Logs, Vercel Logs

## Marxa enrere

Si alguna cosa va malament, has de poder revertir ràpid:

```bash
# Vercel
vercel rollback

# Railway
railway rollback

# Docker
docker-compose down
docker-compose up -d --build
```

## Conclusió

El desplegament és un procés que ha de ser repetible i fiable. Automatitza tot el que puguis amb CI/CD i tingues sempre un pla de marxa enrere.

Al proper article parlaré de com integrar Stripe per a pagaments a la teva aplicació Nuxt.
