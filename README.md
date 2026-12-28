# Leined18.github.io

Portafolio personal de **Danpalac** desplegado con GitHub Pages. El objetivo del repositorio es ofrecer una visión clara y escalable del trabajo realizado (cursus 42, proyectos paralelos, stack técnico y métricas en vivo), cuidando la arquitectura front-end para iterar con facilidad.

## Estructura

```
.
├── assets/                 # Imágenes, fuentes (con su licencia) e iconos SVG
├── index.html              # Entrada: Leined World
├── mensajes/               # Colección de mensajes (datos, estilos y lógica propios)
├── portfolio/              # Páginas del portfolio, con header.html y footer.html comunes
└── static/
    ├── css/
    │   ├── base.css        # Tokens (color, tipografía, espacio), fuentes y reset
    │   ├── layout.css      # Cabecera, página y pie
    │   ├── components/     # buttons, rows (listas), fox, showcase (VitaTools)
    │   ├── pages/          # Lo propio de cada página
    │   └── styles.css      # Reúne lo común
    ├── data/               # projects, skills y vitatools en JSON
    └── js/
        ├── dom.js          # Utilidades compartidas
        ├── layout.js       # Inserta cabecera y pie
        └── ...             # Un módulo por página: projects, skills, stats, showcase
```

## Cómo cambiar el contenido

- **Colores, letra y espacios**: variables de `static/css/base.css`. El acento (`--color-accent`) se reserva para acciones.
- **Proyectos de 42**: `static/data/projects.json`. Con `"score": null` se muestra «—».
- **Habilidades**: `static/data/skills.json`. Si una lleva `items`, se despliega. `icon` es el nombre de un SVG de `assets/icons/`.
- **VitaTools**: `static/data/vitatools.json`. Al hacer público un repositorio, cambia su `"public": false` a `true` y el candado pasa a ser un enlace al código. Un módulo nuevo es una entrada más: el arco reparte las piezas solo.
- **Menú y pie**: `portfolio/header.html` y `portfolio/footer.html`, para todas las páginas.

## Desarrollo local

1. Clona el repositorio.
2. Instala dependencias opcionales para linting (requiere Node 18+):
	```bash
	npm install
	```
3. Para que los parciales y fuentes de datos carguen sin depender del fallback remoto, levanta un servidor local sencillo (por ejemplo, `npx serve` o `python -m http.server`) y navega a `http://localhost:PORT`.
4. Si prefieres abrir `index.html` directamente desde el sistema de archivos, el sitio seguirá funcionando pero recurrirá al contenido hospedado en GitHub Raw como respaldo.
5. Para emular GitHub Pages en otra carpeta, respeta las rutas relativas (no utilices `/ruta/absoluta`).

## Validaciones disponibles

- `npm run lint:html`: analiza la semántica básica de los HTML con HTMLHint.
- `npm run lint:css`: valida las hojas de estilo con Stylelint.
- `npm run lint`: ejecuta ambas tareas en cascada.

## Próximos pasos

1. Exponer la integración musical como microservicio y enlazarlo desde el portafolio cuando esté listo.
2. Añadir pruebas visuales (Percy, Playwright) para asegurar consistencia tras refactors.
3. Documentar patrones de componentes con Storybook o estilo similar para el sistema de diseño.

---

**En producción:** https://Leined18.github.io/index
