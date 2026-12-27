<!--
  Envoltorio reutilizable que expande su contenido a ancho completo según
  avanza el scroll. Debe colocarse como hijo directo de una sección a ancho
  completo: el plugin de movimiento calcula `--p` (0 → 1) sobre `[data-expand]`
  y los estilos de `.scroll-expand` recortan el marco con `clip-path`.
-->
<template>
  <div data-expand class="scroll-expand">
    <slot />
  </div>
</template>
