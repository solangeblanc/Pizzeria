

## Estructura de archivos

```text
Pizzeria/
├── assets/
│   ├── aceitunasNegra.jpg
│   ├── albahaca.jpeg
│   ├── anana.jpg
│   ├── chef1.jpg
│   ├── copa.jpg
│   ├── logo.png
│   ├── mantel.jpg
│   ├── mantelcuadrille.jpg
│   ├── pizzero1.jpg
│   └── volcan.jpg
├── index.html
├── styles.css
├── app.js
└── README.md
## Stack tecnológico

* **HTML5 semántico**
* **Bootstrap 5.3** (Navbar, Carousel, Offcanvas, Modal, Accordion, Toast)
* **CSS3 personalizado** (`styles.css`) + **Google Fonts** (`Fraunces` y `Plus Jakarta Sans`)
* **JavaScript (ES6+)** (`app.js`) con `localStorage` y **Web Crypto API**
* **Lucide Icons**
## Seguridad y buenas prácticas front-end

* **Prevención básica de XSS:** sanitización de datos dinámicos mediante `escapeHTML()` antes de inyectar contenido en el DOM.
* **Política de seguridad de contenido (`CSP`):** cabecera `Content-Security-Policy` configurada en `index.html` para restringir orígenes de scripts, estilos, fuentes e imágenes.
* **Integridad de recursos externos (`SRI`):** atributos `integrity` en enlaces CDN de Bootstrap.
* **Persistencia segura:** lectura y escritura en `localStorage` protegidas con `try/catch` y claves versionadas.
