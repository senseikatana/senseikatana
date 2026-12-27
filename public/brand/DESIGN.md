# SenseiKatana — Design System

Marca personal de **Sergio Jurado** (SenseiKatana). Sistema **sobrio y de código**, definido
por un **emblema circular de katana** y una paleta **Tailwind Spec v3 de 9 sombras** por
familia. Paleta definitiva: **Vermell Base** (principal), **Blau Capsule** (secundario),
**Groc Senyera** (acento) y **Escala de Grisos** (neutros).

> Fuente de verdad de color: `public/brand/brand-palette.jpeg`. Logotipo definitivo:
> `public/brand/logo-brand-2.png`. Los tokens se exponen como variables CSS en `:root` de
> `app/assets/css/main.css` (`--vermell-*`, `--blau-*`, `--groc-*`, `--gris-*`) y como
> utilidades Tailwind (`bg-vermell-500`, `text-gris-900`, …).

---

## 1. Logotipo

### 1.1 Descripción

- **Marca:** emblema circular de katana. Una katana estilizada ocupa el centro, con un
  diafragma/iris circular rematando el conjunto. Alrededor, un anillo doble con ocho hojas
  (cuatro pares) y puntos de remate; en los puntos cardinales, cuatro kanjis — 先生 (sensei),
  発達 (desarrollo), 刀 (katana) y デザイン (diseño) — con puntos ornamentales.
- **Variante alterna:** kabuto (casco samurái) estilizado dentro del mismo anillo, con los
  kanjis 先生 y 刀 a los lados (`logo-brand-1.png`).
- **Estilo:** trazo plano, un solo color (Vermell Base), sin degradados ni rellenos
  complejos. Escala nítido desde el favicon hasta el cartel.
- **Formato:** imagen raster definitiva (`logo-brand-2.png`); la UI usa la versión web
  optimizada (`logo-senseikatana.png`). No hay texto vivo ni fuentes externas.

### 1.2 Construcción

- **Emblema completo:** círculo exterior (anillo doble + kanjis + hojas + puntos), diámetro
  de la pieza. El centro lo ocupa la katana y el diafragma.
- **Marca recortada (icono):** para tamaños pequeños se usa solo el círculo interior
  (diafragma + katana), recortado a la zona central del emblema.

### 1.3 Variantes y archivos

| Archivo                            | Uso                                                        |
| ---------------------------------- | ---------------------------------------------------------- |
| `public/brand/logo-brand-2.png`    | Emblema definitivo (katana + kanjis), Vermell Base.        |
| `public/brand/logo-brand-1.png`    | Emblema alterno (kabuto + kanjis), Vermell Base.           |
| `public/brand/logo-senseikatana.png` | Recurso web optimizado (512×512 RGBA) para header/footer.  |
| `public/brand/brand-palette.jpeg`  | Paleta definitiva (fuente de verdad de color).             |

- **Fondo claro:** `logo-brand-2.png` tal cual (o `logo-senseikatana.png` en la UI).
- **Fondo oscuro / foto:** variante clara del mismo emblema (los kanjis y el anillo se
  leen sobre `gris-900`).

### 1.4 Área de seguridad y tamaños

- **Área de seguridad:** deja un margen de al menos un radio del anillo exterior alrededor
  del emblema. No acerques texto ni bordes a menos de ese margen.
- **Tamaño mínimo:** emblema completo ≥ **40 px** de ancho; para iconos usar el recorte
  circular interior.

### 1.5 Usos correctos e incorrectos

- ✅ Emblema en Vermell Base sobre fondos claros; variante clara sobre fondos oscuros.
- ✅ Mantener la proporción 1:1 (cuadrada). No estirar.
- ❌ No rotar, ni reflejar, ni cambiar el grosor de trazo.
- ❌ No añadir sombras, degradados ni contornos; no recolorar fuera de la paleta.
- ❌ No usar el emblema sobre un fondo del mismo tono (bajo contraste).

---

## 2. Paleta — Tailwind Spec v3 (9 sombras, base 500)

Sistema de **4 familias × 9 sombras (100–900)**. Base = `500`. Los nombres de familia se usan
en documentación; las variables semánticas, en código. Todas las sombras están en
`branding-senseikatana-02.jpeg`.

### 2.1 Vermell Base — Principal (`#FE4D7C`)

Color corporativo e identidad web principal. Marca, CTA, enlaces activos, acentos de color.

| Sombra | 100 | 200 | 300 | 400 | **500 (BASE)** | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hex | `#FFF0F3` | `#FED2DC` | `#FEA6BC` | `#FE799B` | **`#FE4D7C`** | `#E42C5D` | `#B81442` | `#8C0A2D` | `#5E031A` |

### 2.2 Blau Capsule — Secundario (`#1A2E4C`)

Confianza, rigor técnico y solidez B2B. Etiquetas, navegación tipo código, detalles secundarios.

| Sombra | 100 | 200 | 300 | 400 | **500 (BASE)** | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hex | `#E4F0F7` | `#C1D3E6` | `#8EAFD1` | `#4F7FB0` | **`#1A2E4C`** | `#14253F` | `#101D32` | `#0C1525` | `#080E1A` |

### 2.3 Groc Senyera — Acento (`#F5B014`)

Identidad local, luz y chispa tecnológica. Detalles, badges, números destacados, toques cálidos.

| Sombra | 100 | 200 | 300 | 400 | **500 (BASE)** | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hex | `#FEF6DE` | `#FDE6A6` | `#FBD268` | `#F8C138` | **`#F5B014`** | `#D49308` | `#A67003` | `#7A5001` | `#523400` |

### 2.4 Escala de Grisos — Neutros (`#F3F1EC` → `#0D0D0D`)

Interfaz, textos, fondos y Dark Theme (sin blancos ni negros puros).

| Sombra | 100 | 200 | 300 | 400 | **500 (BASE)** | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hex | `#F3F1EC` | `#D5D5D3` | `#A6A9AD` | `#6C727D` | **`#374151`** | `#2D3440` | `#22272F` | `#181A1E` | `#0D0D0D` |

### 2.5 Contraste (WCAG)

- **`gris-900` sobre `gris-100`:** contraste alto (≈ 15:1) → texto principal.
- **`vermell-500` sobre `gris-100`:** adecuado para texto grande, iconos y elementos de
  marca; para texto pequeño usa `gris-900` o `gris-500`.
- **`groc-500`:** solo sobre `gris-900` (≈ 8:1) para texto; sobre fondos claros, úsalo como
  acento visual (bordes, rellenos) sin texto pequeño encima.
- **Blanco sobre `vermell-500`:** válido para botones y CTA.

### 2.6 Uso recomendado

- **Primario (Vermell Base):** marca, botones principales, estados activos, subrayados.
  Máximo ~10 % de una vista para no saturar.
- **Secundario (Blau Capsule):** cuerpo secundario, tablas, footers, código sobre fondo claro.
- **Acento (Groc Senyera):** detalles, badges, números destacados, pequeños toques cálidos.
- **Neutros (Escala de Grisos):** estructura de la interfaz (fondos, tarjetas, bordes, texto).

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
| `--paper`     | `var(--gris-100)`                   |
| `--paper-2`   | `var(--gris-200)`                   |
| `--ink`       | `var(--gris-900)`                   |
| `--signal`    | `var(--vermell-500)`                |
| `--brand`     | `var(--vermell-500)`                |

---

## 6. Archivos

```
public/brand/
  DESIGN.md      # esta ficha (fuente de verdad del design system)
  BRAND.md       # ficha de identidad (emblema y paleta definitivos)
  brand-palette.jpeg            # paleta definitiva
  logo-brand-2.png              # emblema definitivo (katana + kanjis)
  logo-brand-1.png              # emblema alterno (kabuto)
  logo-senseikatana.png         # recurso web optimizado (512×512 RGBA)
```
