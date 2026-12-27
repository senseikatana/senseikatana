# SenseiKatana — identidad visual

Marca personal de **Sergio Jurado** (SenseiKatana). Sistema sobrio y de lectura técnica,
definido por un **emblema circular de katana** y una paleta **Tailwind de 9 sombras** por
familia, con base en `500`. Paleta definitiva: **Vermell Base** (principal), **Blau Capsule**
(secundario), **Groc Senyera** (acento) y **Escala de Grisos** (neutros).

> Fuente de verdad: `public/brand/branding-senseikatana-02.jpeg`. El logotipo definitivo es
> `public/brand/logo-senseikatana-06.png`.

## Logotipo

- **Emblema:** katana estilizada en el centro, rodeada por un anillo doble con ocho hojas
  (cuatro pares) y puntos de remate. Alrededor del anillo, cuatro kanjis en los puntos
  cardinales — 先生 (sensei) arriba, 発達 (desarrollo) a la derecha, 刀 (katana) abajo y
  デザイン (diseño) a la izquierda — junto a puntos ornamentales.
- **Centro:** un diafragma/iris circular dentro de la katana, que remata el emblema.
- **Color:** el emblema completo se dibuja en el **Vermell Base** (`#FE4D7C`) sobre fondo
  claro/neutro; es el rojo corporativo e identidad web principal. La marca se sirve como
  imagen raster (`logo-senseikatana-06.png`) y no como texto vivo ni formas vectoriales.
- **Fondo:** la variante definitiva se presenta sobre fondo neutro claro (gris `100` de la
  escala), listo para insertarse en fondos `paper`; para fondos oscuros se aplica la variante
  clara derivada del mismo emblema.
- **Uso:** la marca se usa a tamaño legible (emblema completo con kanjis) en el header,
  footer y piezas de identidad. Para iconos pequeños se usa el emblema recortado al círculo
  interior (diafragma + katana) en `public/icons/`.

## Paleta — Tailwind Spec v3 (9 sombras, base 500)

Sistema de **4 familias × 9 sombras (100–900)**. La base de cada familia es la sombra `500`,
que es la que se usa como color corporativo. Los nombres de familia y su propósito:

| Familia | Base (500) | Propósito |
| --- | --- | --- |
| **Vermell Base** | `#FE4D7C` | Color corporativo e identidad web principal. |
| **Blau Capsule** | `#1A2E4C` | Confianza, rigor técnico y solidez B2B. |
| **Groc Senyera** | `#F5B014` | Identidad local, luz y chispa tecnológica. |
| **Escala de Grisos** | `#F3F1EC → #0D0D0D` | Interfaz, textos, fondos y Dark Theme (sin blancos ni negros puros). |

La escala completa está en `branding-senseikatana-02.jpeg` y se expone como variables CSS en
`:root` de `app/assets/css/main.css` (`--vermell-100…900`, `--blau-100…900`,
`--groc-100…900`, `--gris-100…900`) y como utilidades Tailwind (`bg-vermell-500`, etc.).

## Tipografía

Inspirada en el CV de Sergio (`public/cv/cv_sergiojurado.pdf`), que combina etiquetas en
`Liberation Mono` y títulos en negrita:

- **Display y titulares:** JetBrains Mono (600–800), con tracking apretado. Da al sitio
  una lectura de código y desarrollador sin perder jerarquía.
- **Interfaz, etiquetas y código:** JetBrains Mono (400–500).
- **Cuerpo de texto:** Instrument Sans (400–600) para lectura cómoda.
- **Logotipo:** imagen raster del emblema; no depende de fuentes instaladas.

## Archivos

Todo en `public/brand/`:

```
public/brand/
  BRAND.md                        # esta ficha
  DESIGN.md                       # design system (tokens y componentes)
  branding-senseikatana-02.jpeg   # paleta definitiva (fuente de verdad de color)
  logo-senseikatana-06.png        # emblema definitivo (logotipo final)
```

## Uso

- **Espacio libre:** deja al menos el radio del anillo exterior alrededor del emblema.
- **Tamaño mínimo:** 40 px de ancho en pantalla; por debajo usar el icono de
  `public/icons/`. En impresión, 15 mm de ancho.
- **Contraste:** sobre fondos claros usar el emblema en Vermell Base; sobre oscuros, la
  variante clara del mismo emblema. No recolorear fuera de la paleta definitiva.
- **Combinación de color:** `vermell-500` conduce la interfaz y el foco; `blau-500` ordena
  etiquetas, navegación tipo código y detalles secundarios; `groc-500` queda como acento
  puntual (detalles, badges, cifras). Los grises sostienen superficies y texto.
- **No** recolorear fuera de esta paleta, no deformar ni estirar el emblema, no añadir
  sombras ni degradados al logotipo, no separar el anillo, las hojas ni los kanjis.

## Aplicación actual

- Header, footer y barra de admin usan el emblema definitivo (`logo-senseikatana-06.png`)
  como imagen, con la variante clara sobre fondo oscuro. El header de escritorio toma la
  navegación tipo código de jonmircha.com (`code-nav` entre corchetes); en pantallas
  chicas es una barra fija abajo con panel desplegable.
- Tema claro: fondo `gris-100`, superficies derivadas, texto `gris-900`, primario
  `vermell-500`, secundario `blau-500`, acento `groc-500`. Tema oscuro: fondo `gris-900`,
  superficies derivadas, texto claro, primario/acento con las sombras claras
  (`vermell-400`, `groc-400`) y secundario `blau-400`.
- `public/icons/og-image.png` usa el emblema con retrato circular y la paleta definitiva;
  `public/icons/og-image-positive.png` es su par positiva.
