---
locale: es
slug: deploying-nuxt-4-to-production
title: Desplegar Nuxt 4 en producción
date: '2025-07-20'
readingTime: 2 min de lectura
description: Guía paso a paso para desplegar una aplicación Nuxt 4 en Vercel, Railway
  o un VPS con Docker.
tags:
- deployment
- nuxt
- docker
- vercel
- devops
cover: '/img/blog/deploying-nuxt.svg'
coverAlt: "Pipeline de despliegue que conecta un build con Vercel, Railway y Docker"
pinned: false
draft: false
---

# Desplegar Nuxt 4 en producción

Construir una aplicación es solo la mitad del trabajo. Desplegarla correctamente es lo que separa un proyecto profesional de uno amateur.

## Opciones de despliegue

### 1. Vercel (recomendado para empezar)

Vercel tiene soporte nativo para Nuxt. Es la opción más sencilla:

```bash
# Install the CLI
npm i -g vercel

# Deploy
vercel
```

Configuración en `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  nitro: {
    preset: 'vercel',
  },
});
```

### 2. Railway

Railway es excelente para aplicaciones con backend:

```toml
# railway.toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "node .output/server/index.mjs"
```

### 3. Docker (VPS)

Para tener control total, Docker es la mejor opción:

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

## Variables de entorno

Nunca escribas secretos en el código:

```bash
# .env.production
STRIPE_SECRET_KEY=sk_live_xxx
DATABASE_URL=postgresql://...
SITE_URL=https://senseikatana.com
```

## Lista de comprobación del despliegue

- [ ] Variables de entorno configuradas
- [ ] Build sin errores (`bun run build`)
- [ ] Pruebas pasando (`bun run test`)
- [ ] Lint limpio (`bun run lint`)
- [ ] Metaetiquetas SEO configuradas
- [ ] Sitemap generado
- [ ] Analítica configurada
- [ ] Seguimiento de errores (Sentry, etc.)
- [ ] SSL/HTTPS activo
- [ ] Redirecciones de dominio configuradas

## Monitorización

Una vez en producción hay que monitorizar:

1. **Disponibilidad**: UptimeRobot, Better Stack
2. **Errores**: Sentry, LogRocket
3. **Rendimiento**: Vercel Analytics, Web Vitals
4. **Logs**: Railway Logs, Vercel Logs

## Vuelta atrás

Si algo va mal, tienes que poder revertir rápido:

```bash
# Vercel
vercel rollback

# Railway
railway rollback

# Docker
docker-compose down
docker-compose up -d --build
```

## Conclusión

El despliegue es un proceso que debe ser repetible y fiable. Automatiza todo lo que puedas con CI/CD y ten siempre un plan de vuelta atrás.

En el próximo artículo hablaré de cómo integrar Stripe para pagos en tu aplicación Nuxt.
