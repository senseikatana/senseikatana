# SenseiKatana — identidad visual

Marca personal de **Sergio Jurado** (SenseiKatana). Sistema sobrio, con lectura de código
y definido íntegramente en **OKLCH**: anagrama **`(SK:)`**, primario **verde petróleo**,
secundario **azul** complementario, acento **terracota** y neutros derivados de esos tres
tonos (más blanco y negro puros). Tipografía monoespaciada de desarrollador y versiones
positivas/negativas de todo el arte gráfico.

## Logotipo

- **Anagrama:** `SK` de SenseiKatana entre paréntesis balanceados `( )`, con los dos
  puntos `:` alineados a la derecha del monograma. La lectura es la de una anotación de
  tipo de TypeScript: `(SK:)`.
- **Construcción:** las letras, los paréntesis y los dos puntos salen de **Lato Black**
  convertidos a curvas vectoriales. Las letras van en `ink` (fondo claro) o `paper`
  (fondo oscuro); los paréntesis en `petrol` / `petrol-soft` y los dos puntos en
  `terracotta` / `terracotta-soft`.
- **Versión principal clara:** letras en `ink` + paréntesis en `petrol` + dos puntos en
  `terracotta`.
- **Versión principal oscura:** letras en `paper` + paréntesis en `petrol-soft` + dos
  puntos en `terracotta-soft`.
- **Versiones positivas/negativas:** par con fondo opaco y contraste puro — positivo
  fondo `white` con marca `black`, negativo fondo `black` con marca `white` — para
  favicons, tarjetas sociales y usos donde se necesita un bloque cerrado.
- **Versiones monocromas:** una por cada tono de la paleta, con fondo transparente, para
  un solo color.
- **Lockups horizontales:** anagrama `(SK:)` + wordmark `senseikatana` en JetBrains Mono
  Medium, también vectorizados en variantes light, dark, positive y negative.
- Los SVG están construidos con **formas vectoriales** (`<path>`), sin texto vivo ni
  fuentes externas: se pueden editar colores, nodos y tamaños en Figma, Inkscape,
  Illustrator o cualquier editor SVG. Los PNG son RGBA con fondo transparente, salvo las
  variantes positive/negative que incluyen su fondo opaco.

## Paleta — OKLCH

El primario es **verde petróleo** (`petrol`), el secundario es un **azul pizarra**
complementario (`blue`) y el acento es **terracota** (`terracotta`). Los neutros se
derivan de esos tres tonos: `ink`, `ash` y `stone` comparten el eje frío petróleo/azul;
`sand` y `paper` comparten el eje cálido del acento terracota. Blanco y negro quedan
puros (`oklch(1 0 0)` y `oklch(0 0 0)`). El naranja/terracota ya no es color primario.

| Nombre              | OKLCH                   | Hex       | Rol                                                     |
| ------------------- | ----------------------- | --------- | ------------------------------------------------------- |
| **black**           | `oklch(0 0 0)`          | `#000000` | Negro puro. Fondo negativo.                             |
| **white**           | `oklch(1 0 0)`          | `#FFFFFF` | Blanco puro. Fondo positivo.                            |
| **ink**             | `oklch(0.16 0.014 225)` | `#070F12` | Tinta azulada derivada. Texto y fondos oscuros.         |
| **ash**             | `oklch(0.36 0.02 225)`  | `#324045` | Carbón azulado derivado. Texto secundario.              |
| **stone**           | `oklch(0.74 0.018 200)` | `#9EAEAF` | Gris petróleo derivado. Texto apagado sobre oscuro.     |
| **sand**            | `oklch(0.88 0.03 82)`   | `#E1D6C2` | Arena derivada del acento. Bordes y superficies suaves. |
| **paper**           | `oklch(0.965 0.012 88)` | `#F7F3EB` | Papel cálido derivado. Fondo claro y texto oscuro.      |
| **petrol**          | `oklch(0.43 0.078 195)` | `#005D5D` | Primario. Verde petróleo en tema claro.                 |
| **petrol-soft**     | `oklch(0.7 0.085 192)`  | `#57AFAC` | Primario brillante para tema oscuro.                    |
| **blue**            | `oklch(0.48 0.095 252)` | `#326091` | Secundario. Azul complementario en tema claro.          |
| **blue-soft**       | `oklch(0.72 0.085 250)` | `#7BA9D8` | Secundario brillante para tema oscuro.                  |
| **terracotta**      | `oklch(0.52 0.148 40)`  | `#AC4318` | Acento. Terracota en tema claro.                        |
| **terracotta-soft** | `oklch(0.68 0.135 45)`  | `#DB7B4D` | Acento brillante para tema oscuro.                      |

Contraste (WCAG): `ink` sobre `paper` **17.5:1**, `ash` sobre `paper` **9.8:1**,
`petrol` sobre `paper` **7.0:1**, `blue` sobre `paper` **5.9:1**, `terracotta` sobre
`paper` **5.3:1**. En oscuro: `paper` sobre `ink` **17.5:1**, `stone` sobre `ink`
**8.5:1**, `petrol-soft` sobre `ink` **7.5:1**, `blue-soft` sobre `ink` **7.9:1**,
`terracotta-soft` sobre `ink` **6.4:1**. Los roles `*-soft` se usan sobre fondos oscuros
y el texto oscuro sobre ellos (`ink` sobre `terracotta-soft` **6.4:1**).

Los tokens de la web están en `src/styles/global.css` (notación `oklch()` en todo el
sistema) y los colores de tema en `src/lib/theme.ts` y `src/layouts/BaseLayout.astro`.
La paleta también está en `public/brand/palette.json` y `public/brand/palette.css`.

## Tipografía

Inspirada en el CV de Sergio (`public/cv/cv_sergiojurado.pdf`), que combina etiquetas en
`Liberation Mono` y títulos en negrita:

- **Display y titulares:** JetBrains Mono (600–800), con tracking apretado. Da al sitio
  una lectura de código y desarrollador sin perder jerarquía.
- **Interfaz, etiquetas y código:** JetBrains Mono (400–500).
- **Cuerpo de texto:** Instrument Sans (400–600) para lectura cómoda.
- **Logotipo:** Lato Black convertido a curvas.
- **Referencia del CV:** Liberation Mono en etiquetas y metadatos, negritas sans para
  títulos. El logotipo no depende de fuentes instaladas al estar en curvas.

## Archivos

Todo en `public/brand/` (el ZIP del brand kit queda pendiente de confirmación y permiso explícito):

```
public/brand/
  BRAND.md                        # esta ficha
  brand-sheet.png                 # alias de la vista general positiva
  brand-sheet-positive.png        # hoja de marca positiva (fondo white)
  brand-sheet-negative.png        # hoja de marca negativa (fondo black)
  palette.json                    # paleta y ficha de marca en JSON
  palette.css                     # variables CSS de la paleta OKLCH
  sk-mark-light.svg               # anagrama principal para fondo claro
  sk-mark-dark.svg                # anagrama principal para fondo oscuro
  sk-mark-positive.svg            # anagrama positivo: fondo white, marca black
  sk-mark-negative.svg            # anagrama negativo: fondo black, marca white
  sk-mark-{black,white,ink,ash,stone,sand,paper,petrol,petrol-soft,blue,blue-soft,terracotta,terracotta-soft}.svg
  sk-lockup-light.svg             # horizontal para fondo claro
  sk-lockup-dark.svg              # horizontal para fondo oscuro
  sk-lockup-positive.svg          # horizontal con fondo white
  sk-lockup-negative.svg          # horizontal con fondo black
  og-image.svg                    # tarjeta social editable (alias negativa)
  og-image-positive.svg / .png
  og-image-negative.svg / .png
  png/
    sk-mark-*-512.png             # RGBA transparente (salvo positive/negative)
    sk-mark-*-1024.png
    sk-lockup-*-512.png
    sk-lockup-*-1024.png
    icon-{brand,negative,positive}-{32,180,192,512}.png
```

Iconos de sitio en `public/icons/`:

```
favicon.svg (alias brand) · favicon-brand.svg · favicon-positive.svg · favicon-negative.svg
favicon-32.png · favicon-192.png · favicon.ico
apple-touch-icon.png · icon-512.png · icon-positive-512.png · icon-negative-512.png
favicon-positive-192.png · favicon-negative-192.png
og-image.png (alias negativa) · og-image-positive.png · og-image-negative.png
```

Retrato en `public/img/`:

```
20260418_0958_fotocv_169704.png   # original
portrait-cutout.png               # recorte transparente B/N
portrait-circle.png               # recorte circular transparente 720×720
portrait-circle-720.avif / .webp  # derivados optimizados
portrait-cutout-479.avif / .webp
```

## Uso

- **Espacio libre:** dejá al menos la altura del paréntesis `(` alrededor del anagrama.
- **Tamaño mínimo:** 24 px de ancho en pantalla; por debajo usar el icono cuadrado de
  `public/icons/`. En impresión, 12 mm de ancho.
- **Contraste:** sobre fondos claros usar `sk-mark-light`; sobre oscuros, `sk-mark-dark`.
  Para un bloque cerrado, usar `sk-mark-positive` (fondo `white`) o `sk-mark-negative`
  (fondo `black`). Si el fondo es una foto o color medio, usar una versión monocroma de
  alto contraste.
- **Combinación de color:** `petrol` conduce la interfaz y el foco; `blue` ordena
  etiquetas, navegación tipo código y detalles secundarios; `terracotta` queda como
  acento puntual (colon del logo, subrayados, cifras). Los neutros derivados sostienen
  superficies y texto.
- **No** recolorear fuera de esta paleta OKLCH, no deformar el anagrama, no agregar
  sombras ni degradados al logotipo, no separar los paréntesis ni los dos puntos de las
  letras.
- **Fotografía:** retrato en blanco y negro, recortado sin fondo y presentado en un
  círculo. La web sirve `portrait-circle-720.avif` / `.webp` (con `portrait-circle.png`
  como respaldo) y usa el recorte para el hero, About, brand sheets y tarjetas sociales.
- **Versionado positivo/negativo:** todo el arte gráfico principal (anagrama, lockup,
  favicon/iconos, hoja de marca y tarjetas OG) tiene su par positiva y negativa.

## Aplicación actual

- Header, footer y barra de admin usan el componente `src/components/sk-mark.tsx` con la
  geometría `(SK:)`, adaptado al tema claro/oscuro. El header de escritorio toma la
  navegación tipo código de jonmircha.com (`code-nav` entre corchetes); en pantallas
  chicas es una barra fija abajo con panel desplegable.
- El hero usa una pantalla partida `paper` / `ink` con tipografía gigante JetBrains Mono,
  retrato circular en blanco y negro con anillos y marcas de encuadre en `petrol`, stack
  en formato código y las cifras repartidas entre las dos mitades.
- La sección About se presenta como una ficha de perfil enmarcada, con barra de los 10
  tonos de marca, retrato circular, manifiesto, datos y servicios.
- Tema claro: fondo `paper`, superficies derivadas de `paper`, texto `ink`/`ash`,
  primario `petrol`, secundario `blue`, acento `terracotta`. Tema oscuro: fondo `ink`,
  superficies derivadas de `ink`, texto `paper`/`stone`, primario `petrol-soft`,
  secundario `blue-soft`, acento `terracotta-soft`.
- `public/icons/og-image.png` usa la tarjeta negativa con retrato circular y paleta
  OKLCH; `public/icons/og-image-positive.png` es su par positiva.
