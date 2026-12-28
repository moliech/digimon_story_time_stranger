# Time Stranger — Digipedia y Planificador de Evoluciones (ES)

Web app móvil ligera y **PWA offline** para **Digimon Story: Time Stranger**: incluye el árbol desplegable de digievoluciones estilo Grindosaur, buscador de rutas paso a paso (**A → B**), la Digipedia completa de los **475 Digimon** con sprites y estadísticas, y la pestaña **Mi Equipo** para seguir tus metas de entrenamiento desde el teléfono o el PC.

Proyecto fan guiado por **Esteban J Molina** ([`@moliech`](https://github.com/moliech)).

🔗 **Enlace público (GitHub Pages):** https://moliech.github.io/digimon_story_time_stranger/

---

## ¿Qué incluye?

- **Árbol desplegable interactivo (`[+]` / `[-]`):**
  - Escoge cualquier Digimon inicial (*Starters*, *In-Training I*, *In-Training II*, recientes o buscador instantáneo).
  - Despliega ramas indefinidamente hacia adelante (**Evoluciones**) o hacia atrás (**De-digievoluciones**) con protección contra ciclos.
  - Botón para mostrar u ocultar los requisitos de digievolución directamente en cada nodo, expandir un nivel o colapsar todo.
- **Buscador de rutas (A → B):**
  - Calcula hasta **3 rutas alternativas óptimas** usando Dijkstra + Yen K-shortest, incluyendo pasos de *de-digievolución* cuando convienen.
  - Filtros para permitir o evitar de-digievoluciones, objetos o Jogress, y selector de descuento por personalidad (`0%` a `-80%`).
- **Digipedia completa (475 Digimon):**
  - Sprites en local (`WebP 128×128`), búsqueda instantánea por nombre, `#número`, tipo, rasgo o habilidad.
  - Filtros por etapa (*In-Training I* a *Mega +*), atributo, montable, objeto, Jogress y progreso (`Obtenidos / Faltantes`).
  - Ficha modal con requisitos, evoluciones clicables, stats `Lv.1 / Lv.99`, resistencias de atributo/elemento y habilidades.
  - Descripciones en español traducidas por Esteban J. Molina con asistencia de Antigravity (Gemini).
- **Mi Equipo y sincronización PC ↔ Teléfono:**
  - Guarda tus Digimon actuales, su meta y notas en `localStorage` con cálculo automático del siguiente paso y botón **Avanzar paso**.
  - **Enlace directo `#team=...`**, exportación/importación en JSON y botón para **cachear los 475 sprites** y usar la app 100% sin conexión.
- **QR offline y PWA instalable:**
  - Código QR generado en SVG localmente y Service Worker (`sw.js`).

---

## Estructura del proyecto

```text
digimon_story_time_stranger/
├── index.html            # Estructura principal (4 pestañas) y modales
├── styles.css            # Estética oscura inspirada en el planificador y Digivice
├── manifest.webmanifest  # Configuración PWA instalable
├── icon.svg              # Ícono vectorial de la app
├── sw.js                 # Service Worker para modo offline
├── .nojekyll             # Sirve archivos estáticos directo en GitHub Pages
├── assets/
│   └── icons/            # 475 sprites optimizados en WebP (128×128)
├── data/
│   ├── digimon.js        # Base de datos de los 475 Digimon y sus ramas
│   └── descriptions_es.js # Descripciones traducidas al español
└── js/
    ├── icons.js          # Metadatos visuales, íconos SVG y generador QR offline
    ├── i18n.js           # Etiquetas bilingües y traducción de habilidades
    ├── planner.js        # Requisitos con descuento y rutas óptimas A→B
    └── app.js            # UI, árbol desplegable, filtros, equipo y sincronización
```

---

## Cómo usarla en local o publicarla

### Abrir en local
- Con servidor local (recomendado para probar el Service Worker y el modo offline):
  ```bash
  python -m http.server 8125
  ```
  Luego abre `http://localhost:8125` en tu navegador.

### Activar GitHub Pages
1. Sube este repositorio a https://github.com/moliech/digimon_story_time_stranger.
2. Ve a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Source: `Deploy from a branch`**.
4. Elige la rama **`main`** y la carpeta **`/ (root)`**, y haz clic en **Save**.
5. En ~1 minuto quedará disponible en https://moliech.github.io/digimon_story_time_stranger/.

---

## Derechos y Créditos

- *Digimon*, *Digimon Story: Time Stranger*, sus personajes, nombres, estadísticas y sprites pertenecen a **Bandai Namco Entertainment** / **Akiyoshi Hongo / Toei Animation**.
- Diseño del árbol desplegable inspirado en el *Digivolution Planner* de **Grindosaur**.
- Datos y sprites recopilados a partir del repositorio comunitario [`BSoD38/time-stranger-tree`](https://github.com/BSoD38/time-stranger-tree).
- Descripciones en español traducidas por Esteban J. Molina con asistencia de Antigravity (Gemini). El juego incluye voces en japonés e inglés; el español es localización de texto.
- Proyecto fan sin fines de lucro creado para consulta personal mientras se juega.
