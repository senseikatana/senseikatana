# SenseiKatana — Design System

Marca personal de **Sergio Jurado** (SenseiKatana). Sistema **sobrio y de código**, definido
íntegramente en **OKLCH**. El monograma **K** (nacido para el dominio katanakami) pasa a ser la
marca de todo el proyecto, incluido `senseikatana.com`. Paleta de materiales: **Sol Naciente**
(primario), **Sombra de Acero** (secundario), **Oro Sensei** (acento) y cuatro neutros derivados.

> Fuente de verdad de la marca. Los tokens se exponen como variables CSS en `:root` de
> `app/assets/css/main.css` (`--primary-color`, `--accent-color`, `--neutral-1…4`, …).

---

## 1. Logotipo

### 1.1 Descripción

- **Marca:** monograma **K** (katana) dentro de un **anillo**. Lectura: una K de trazo
  geométrico y redondeado, con el filo sugerido por el corte diagonal de los brazos.
- **Estilo:** trazo uniforme con extremos redondeados, sin rellenos complejos ni degradados:
  escala y se reproduce nítido desde el favicon hasta el cartel.

### 1.2 Construcción

Todo el arte vive en un `viewBox="0 0 200 200"` con centro en `(100, 100)`:

- **Anillo:** círculo `r="84"` con `stroke-width="14"`, sin relleno. El hueco interior deja un
  radio libre de `77`.
- **Monograma K** (`stroke-width="15"`, `stroke-linecap="round"`, sin relleno):
  - Fuste (vertical): `M64 50 L64 150`.
  - Brazo superior: `M74 100 L134 52`.
  - Brazo inferior: `M74 100 L134 148`.

La K queda centrada en el anillo con un margen interior uniforme de ~5 unidades. No hay texto
vivo ni fuentes externas: se editan nodos en cualquier editor SVG.

### 1.3 Variantes y archivos

| Archivo                            | Uso                                                        |
| ---------------------------------- | ---------------------------------------------------------- |
| `public/brand/logo.svg`            | Versión principal (anillo + K) en **Sol Naciente**.        |
| `public/brand/logo-light.svg`      | Versión positiva (anillo + K) en **Pergamino Claro** (fondos oscuros). |
| `public/brand/mark.svg`            | Solo la K, **monocroma** (`currentColor`): se tiñe con CSS. |

- **Fondo claro:** `logo.svg` (Sol Naciente sobre el fondo del sitio).
- **Fondo oscuro / foto:** `logo-light.svg` (Pergamino Claro).
- **Inline / tintable:** `mark.svg` con `color` CSS (p. ej. `color: var(--primary-color)`).

### 1.4 Área de seguridad y tamaños

- **Área de seguridad:** deja un margen de al menos **un grosor de anillo (14 u)** alrededor del
  círculo. No acerques texto ni bordes a menos de ese margen.
- **Tamaño mínimo:** marca sola ≥ **24 px**; anillo + K completo ≥ **40 px** de alto.

### 1.5 Usos correctos e incorrectos

- ✅ Monocromo o en un solo color de la paleta; variante clara sobre fondos oscuros.
- ✅ Mantener la proporción 1:1 (cuadrada). No estirar.
- ❌ No rotar, ni reflejar, ni cambiar el grosor de trazo.
- ❌ No añadir sombras, degradados ni contornos; no rellenar el interior del anillo.
- ❌ No usar la versión roja sobre un fondo del mismo tono (bajo contraste).

---

## 2. Paleta — OKLCH

Paleta de **7 colores** en formato **OKLCH** (perceptualmente uniforme). Los nombres de material
se usan en documentación; las variables semánticas, en código.

| Variable            | Material          | OKLCH                    | Hex        | Uso                                             |
| ------------------- | ----------------- | ------------------------ | ---------- | ----------------------------------------------- |
| `--primary-color`   | **Sol Naciente**  | `oklch(0.623 0.234 20.1)`| `#f42547`  | Marca, CTA, enlaces activos, acentos de color.  |
| `--secondary-color` | **Sombra de Acero** | `oklch(0.358 0.024 264.2)`| `#363d49` | Textos secundarios, bordes fuertes, pie.        |
| `--accent-color`    | **Oro Sensei**    | `oklch(0.820 0.139 90.4)`| `#e7c04b`  | Destacados cálidos, etiquetas, badges.          |
| `--neutral-1`       | **Pergamino Claro** | `oklch(0.916 0.026 102.7)`| `#e6e4d1` | Fondo principal (papel).                        |
| `--neutral-2`       | **Tatami Suave**  | `oklch(0.891 0.020 67.6)`| `#e4d9cd`  | Superficies elevadas, tarjetas.                 |
| `--neutral-3`       | **Niebla de Bambú** | `oklch(0.840 0.016 331.1)`| `#d1c7cf` | Bordes, divisores, estados hover.               |
| `--neutral-4`       | **Tinta Sumi-e**  | `oklch(0.216 0.000 89.9)`| `#1a1a1a`  | Texto principal, botones sólidos.               |

### 2.1 Contraste (WCAG)

- **Tinta Sumi-e sobre Pergamino Claro:** contraste alto (≈ 15:1) → texto principal.
- **Sol Naciente sobre Pergamino Claro:** ≈ 3.4:1 → adecuado para **texto grande, iconos y
  elementos de marca**; para texto pequeño usa **Tinta Sumi-e** o **Sombra de Acero**.
- **Oro Sensei:** solo sobre **Tinta Sumi-e** (≈ 8:1) para texto; sobre fondos claros, úsalo como
  acento visual (bordes, rellenos) sin texto pequeño encima.
- **Blanco sobre Sol Naciente:** ≈ 4.5:1 → válido para botones y CTA.

### 2.2 Uso recomendado

- **Primario (Sol Naciente):** marca, botones principales, estados activos, subrayados. Máximo
  ~10 % de una vista para no saturar.
- **Secundario (Sombra de Acero):** cuerpo secundario, tablas, footers, código sobre fondo claro.
- **Acento (Oro Sensei):** detalles, badges, números destacados, pequeños toques cálidos.
- **Neutros:** estructura de la interfaz (fondos, tarjetas, bordes, texto).

---

## 3. Tipografía

| Rol            | Fuente               | Uso                                              |
| -------------- | -------------------- | ------------------------------------------------ |
| Display        | **Bricolage Grotesque** | Titulares y números grandes (`--font-display`).  |
| Cuerpo         | **Instrument Sans**  | Párrafos y UI (`--font-sans`).                   |
| Mono / código  | **IBM Plex Mono**    | Etiquetas, metadatos, código, kickers (`--font-mono`). |

- **Display:** 600–800, tracking apretado (`-0.04em`), `line-height` 1.0–1.1.
- **Cuerpo:** 400–600, `line-height` 1.55–1.75.
- **Mono:** 400–500, tamaño pequeño (0.66–0.72 rem) con `letter-spacing` amplio para etiquetas.

---

## 4. Layout y componentes

| Token             | Valor                                 | Uso                          |
| ----------------- | ------------------------------------- | ---------------------------- |
| `--gutter`        | `clamp(1rem, 0.4rem + 2.6vw, 2.5rem)` | Margen lateral del shell.    |
| `--radius`        | `clamp(0.75rem, 0.4rem + 1vw, 1.5rem)`| Radios de tarjetas/medios.   |
| `--header-h`      | `4.5rem`                              | Altura de cabecera.          |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)`       | Animaciones de entrada.      |
| `--ease-in-out`   | `cubic-bezier(0.65, 0, 0.35, 1)`      | Transiciones de estado.      |

---

## 5. Mapeo con los tokens del sitio

La paleta se integra en el sistema actual sin romperlo: los tokens de marca alimentan los
semánticos existentes.

| Token actual  | Valor sugerido (marca)              |
| ------------- | ----------------------------------- |
| `--paper`     | `var(--neutral-1)` (Pergamino Claro)|
| `--paper-2`   | `var(--neutral-2)` (Tatami Suave)   |
| `--ink`       | `var(--neutral-4)` (Tinta Sumi-e)   |
| `--signal`    | `var(--primary-color)` (Sol Naciente)|
| `--brand`     | `var(--primary-color)`              |

---

## 6. Archivos

```
public/brand/
  DESIGN.md      # esta ficha (fuente de verdad de la marca)
  BRAND.md       # ficha anterior (identidad (SK:) original; queda como referencia)
  logo.svg       # anillo + K — Sol Naciente (fondo claro)
  logo-light.svg # anillo + K — Pergamino Claro (fondo oscuro)
  mark.svg       # K monocroma (currentColor), para tintar con CSS
```
