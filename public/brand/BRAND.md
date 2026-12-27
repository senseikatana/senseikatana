# SenseiKatana — identidad visual

Marca personal de **Sergio Jurado** (SenseiKatana). Sistema sobrio y de lectura técnica,
definido por un **emblema circular de katana** y una paleta **Tailwind de 9 sombras** por
familia, con base en `500`. Paleta definitiva: **Vermell Base** (principal), **Blau Capsule**
(secundario), **Groc Senyera** (acento) y **Escala de Grisos** (neutros).

> Fuente de verdad de color: `public/brand/brand-palette.jpeg`. Emblema de la web:
> `public/brand/logo-brand-1.png` (kabuto + kanjis), cuyo archivo maestro se
> sirve en la UI a través del recurso web optimizado
> `public/brand/logo-senseikatana.png` (192 px, 10 KB). En la UI el emblema se
> sirve **monocromo** (negro en tema claro, blanco en oscuro) vía filtros CSS,
> sin recolorear el archivo.

## Logotipo

- **Emblema (`logo-brand-1.png`):** kabuto (casco samurái) estilizado dentro de
  un anillo doble, con los kanjis 先生 (sensei) y 刀 (katana) a los lados y hojas en la base.
  Es el maestro del que derivan el recurso web y los iconos del navegador.
- **Color:** el maestro se dibuja en rojo (`#C61E20`) sobre fondo transparente; el color
  corporativo de la interfaz es **Vermell Base** (`#FE4D7C`), que es el que aparece en
  texto, bordes y superficies. La marca se sirve como imagen raster y no como texto vivo
  ni formas vectoriales.
- **Uso en UI:** el header y el footer renderizan `logo-senseikatana.png` (el emblema
  optimizado a 192 px) con la clase `.site-mark`, que aplica
  `grayscale + contrast + brightness/invert` para mostrarlo
  **negro sobre fondo claro** y **blanco sobre fondo oscuro**, conservando la forma interna.
  El maestro `logo-brand-1.png` no se sirve a las visitas: pesa 4,7 MB. Para iconos
  pequeños se usa el emblema recortado al círculo interior en `public/icons/`.

## Paleta — Tailwind Spec v3 (9 sombras, base 500)

Sistema de **4 familias × 9 sombras (100–900)**. La base de cada familia es la sombra `500`,
que es la que se usa como color corporativo. Los nombres de familia y su propósito:

| Familia | Base (500) | Propósito |
| --- | --- | --- |
| **Vermell Base** | `#FE4D7C` | Color corporativo e identidad web principal. |
| **Blau Capsule** | `#1A2E4C` | Confianza, rigor técnico y solidez B2B. |
| **Groc Senyera** | `#F5B014` | Identidad local, luz y chispa tecnológica. |
| **Escala de Grisos** | `#F3F1EC → #0D0D0D` | Interfaz, textos, fondos y Dark Theme (sin blancos ni negros puros). |

La escala completa está en `brand-palette.jpeg` y se expone como variables CSS en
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

```
public/brand/
  BRAND.md                        # esta ficha
  DESIGN.md                       # design system (tokens y componentes)
  brand-palette.jpeg              # paleta definitiva (fuente de verdad de color)
  logo-brand-1.png                # maestro del emblema (kabuto) — 2048 px, 4,7 MB
  logo-senseikatana.png           # recurso web del emblema — 192 px, usado en la UI

public/icons/
  favicon.svg                     # emblema vectorizado (512 px, trazo potrace)
  favicon.ico                     # 16/32/48 px
  favicon-32.png                  # emblema recortado al círculo interior
  favicon-192.png                 # emblema completo
  apple-touch-icon.png            # emblema blanco sobre vermell (180 px)
  og-image.png                    # tarjeta social del sitio
```

El maestro `logo-brand-1.png` no lo descarga ninguna visita: solo se usa para
regenerar los iconos.

## Uso

- **Espacio libre:** deja al menos el radio del anillo exterior alrededor del emblema.
- **Tamaño mínimo:** 40 px de ancho en pantalla; por debajo usar el icono de
  `public/icons/`. En impresión, 15 mm de ancho.
- **Contraste:** en la web el emblema se sirve **monocromo**: negro (`grayscale +
  brightness`) sobre fondos claros y blanco (`grayscale + invert`) sobre oscuros. Para
  piezas impresas o de marca, usar el emblema en Vermell Base. No recolorear fuera de la
  paleta definitiva.
- **Combinación de color:** `vermell-500` conduce la interfaz y el foco; `blau-500` ordena
  etiquetas, navegación tipo código y detalles secundarios; `groc-500` queda como acento
  puntual (detalles, badges, cifras). Los grises sostienen superficies y texto.
- **No** recolorear fuera de esta paleta, no deformar ni estirar el emblema, no añadir
  sombras ni degradados al logotipo, no separar el anillo, las hojas ni los kanjis.

## Aplicación actual

- Header y footer usan el emblema definitivo
  (`logo-senseikatana.png`, derivado del maestro `logo-brand-1.png`) como imagen,
  con la variante clara sobre fondo oscuro. El header de escritorio toma la
  navegación tipo código de jonmircha.com (`code-nav` entre corchetes); en pantallas
  chicas es una barra fija abajo con panel desplegable.
- Tema claro: fondo `gris-100`, superficies derivadas, texto `gris-900`, primario
  `vermell-500`, secundario `blau-500`, acento `groc-500`. Tema oscuro: fondo `gris-900`,
  superficies derivadas, texto claro, primario/acento con las sombras claras
  (`vermell-400`, `groc-400`) y secundario `blau-400`.
- `public/icons/og-image.png` es la imagen social que usa la portada.
