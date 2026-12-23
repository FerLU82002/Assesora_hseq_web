# Assesora HSEQ: sitio web

Sitio estático con cinco pestañas: Inicio, Servicios, Nosotros, Clientes y Contacto. Es HTML, CSS y JavaScript sin dependencias ni compilación.

## Archivos

- `index.html`: todo el sitio. Cada pestaña es una `<section class="v" data-v="...">` y se abre con `#inicio`, `#servicios`, `#nosotros`, `#clientes` o `#contacto`.
- `img/`: fotos, íconos (`s1` a `s9`), fotos de clientes (`c1` a `c10`), logo y video.

## Verlo en tu computadora

Abre `index.html` en el navegador.

## Publicarlo con GitHub Pages

En el repositorio: Settings > Pages > Deploy from a branch > `main` / `(root)`.

## Pendiente

- Decidir si cada uno de los nueve servicios tendrá su propia página.
- Confirmar el dato "+8 empresas": la pestaña Clientes muestra 10.

## Contacto en el sitio

Los botones "Cotizar" y "Enviar" abren WhatsApp al 947 623 527 con el mensaje escrito. No se guarda ningún dato.

## Versión de Navidad (rama `asesora-navidad`)

El tema vive en `navidad.css` y `navidad.js`, más las partes marcadas "Navidad" en `index.html`. La versión normal es el commit `7600f6c`.
