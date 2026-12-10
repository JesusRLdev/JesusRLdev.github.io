Portafolio profesional de Jesús Ramírez León. El contenido de experiencia, formación,
habilidades y proyectos se mantiene en `data/datos.json` y se publica como HTML
estático para que sus datos sigan disponibles sin depender de servicios externos.

## Actualizar el contenido

1. Edita `data/datos.json`.
2. Ejecuta `npm run build` para regenerar las secciones y los datos estructurados de `index.html`.
3. Publica los cambios en GitHub Pages.

El portafolio organiza la información en paneles para evitar el desplazamiento
entre secciones. La navegación, los detalles emergentes y la búsqueda requieren
JavaScript; si está desactivado, todas las secciones se muestran en una página
vertical convencional.

## SEO

El título, la descripción, los metadatos para compartir y el marcado JSON-LD
describen el perfil y los proyectos con información del portafolio. `robots.txt`
y `sitemap.xml` permiten descubrir la página. Después de publicar, verifica el
dominio en Google Search Console y envía `https://jesusrldev.github.io/sitemap.xml`;
usa el informe de rendimiento para orientar futuras mejoras de contenido. Estos
cambios ayudan a la indexación, pero no garantizan una posición específica.
