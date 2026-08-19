---
theme: default
title: ¿Cómo construimos el sitio PWM? — Decisión de tooling y renderizado
info: |
  ## Decisión de arquitectura web
  Qué build tool y qué modelo de renderizado usa el sitio PWM.
class: text-center
transition: slide-left
drawings:
  persist: false
---

# ¿Cómo construimos el sitio PWM?

**Build tool** y **modelo de renderizado** para lecciones estáticas + simuladores interactivos

<div class="mt-8 text-lg opacity-80">
Investigación basada en fuentes primarias · docs/RESEARCH-TOOLING-RENDERING.md
</div>

<div class="mt-12 py-1" @click="$slidev.nav.next">
  Presiona Espacio para continuar <carbon:arrow-right />
</div>

---
transition: fade-out
---

# Qué necesitamos (lo que dice la auditoría)

<div class="grid grid-cols-2 gap-6 mt-6">

<div>

### Contenido

- **8 lecciones HTML estáticas** de PWM automotriz
- Diagramas SVG, matemáticas, callouts
- Fácil de navegar (índice + prev/next)

</div>

<div>

### Interactividad

- **Simuladores** (PWM, osciloscopio, circuito, bomba de combustible)
- Widgets autónomos en la página
- Componentes compartidos con el deck Slidev (hoy Vue)

</div>

</div>

<div class="mt-6 p-4 bg-amber-900/30 rounded-lg border border-amber-500/30">

**Restricciones del equipo**: simplicidad para principiantes, fácil despliegue (Netlify/Vercel/GitHub Pages), sin servidor si es posible.

</div>

---
layout: two-cols
---

# Dos decisiones, no una

<div v-click class="mt-4">

## 1. Build tool (bundler / framework)

¿Quién convierte el código fuente en el sitio final?

</div>

<div v-click class="mt-8">

## 2. Modelo de renderizado

¿Cuándo se genera el HTML que ve el navegador?

- **SPA** — en el navegador, vía JS
- **SSR** — en un servidor, por petición
- **SSG** — en build time, archivos estáticos

</div>

::right::

<div class="mt-24 ml-4 p-6 bg-gray-800/50 rounded-lg">

### La pregunta correcta

> ¿Cuál es la combinación más simple que entrega **HTML estático** para las lecciones y **JS solo donde hace falta** (los simuladores)?

</div>

---
layout: center
---

# Los candidatos — build tools

<div class="grid grid-cols-3 gap-4 mt-6 text-sm">

<div class="p-4 bg-gray-800/50 rounded">
**Vite**<br/>
Bundler + dev server. Multi-page, widgets manuales.
</div>

<div class="p-4 bg-gray-800/50 rounded">
**Rspack**<br/>
Bundler (webpack-compatible). No trae nada para sitios de contenido.
</div>

<div class="p-4 bg-gray-800/50 rounded">
**Astro**<br/>
Framework para sitios de contenido. Construido sobre Vite. Islas.
</div>

<div class="p-4 bg-gray-800/50 rounded">
**VitePress**<br/>
SSG de documentación. Solo Vue.
</div>

<div class="p-4 bg-gray-800/50 rounded">
**Next.js**<br/>
Meta-framework React. Export estático posible, pero pesado.
</div>

<div class="p-4 bg-gray-800/50 rounded">
**Eleventy (11ty)**<br/>
SSG puro. Widgets React/Vue = tooling a mano.
</div>

</div>

<div v-click class="mt-6 p-4 bg-cyan-900/30 rounded-lg border border-cyan-500/30 text-sm">

**Dato clave**: Astro, VitePress y Slidev ya comparten la misma base — **Vite**. No estamos apostando a algo ajeno al ecosistema que ya usamos.

</div>

---
layout: center
---

# Los modelos de renderizado

<div class="grid grid-cols-3 gap-6 mt-6 text-sm">

<div class="p-5 bg-gray-800/50 rounded">

## SPA

- Todo el contenido viaja dentro del **bundle JS**
- Primer paint depende del JS
- Poca señal SEO
- "Heavy-handed" para la mayoría de proyectos

</div>

<div class="p-5 bg-gray-800/50 rounded">

## SSR

- HTML por petición en **un servidor**
- Requiere hosting que ejecute Node/edge
- No lo necesitamos: nada varía por petición

</div>

<div class="p-5 bg-emerald-900/40 rounded border border-emerald-500/30">

## SSG ✅

- HTML generado **en build time**
- Archivos puros → hosting estático gratis
- Contenido ya está en el HTML inicial
- Interactividad **selectiva** (islas)

</div>

</div>

<div v-click class="mt-6 p-4 bg-emerald-900/30 rounded-lg border border-emerald-500/30 text-sm">

**SSG = contenido en HTML + JS solo donde hace falta.** Es exactamente la forma de un sitio de lecciones con simuladores.

</div>

---
layout: center
---

# Comparación rápida

| Opción | Qué es | Widgets React/Vue | Simple | Deploy estático |
|---|---|---|---|---|
| **Vite (MPA)** | Bundler | Ambos | ✅ | `dist` |
| **Rspack** | Bundler | Ambos | ⚠️ | manual |
| **Astro** | Framework SSG | **Ambos, mezclados** | ✅ | `dist` |
| **VitePress** | SSG docs | Solo Vue | ✅ | `.vitepress/dist` |
| **Next.js** | Framework React | Solo React | ⚠️ | `out/` |
| **Eleventy** | SSG puro | No de primera | ✅ | `_site` |

<div v-click class="mt-6 p-4 bg-cyan-900/30 rounded-lg border border-cyan-500/30 text-sm">

Tres candidatos encajan (Vite, Astro, VitePress). **Astro** es el único que soporta React **y** Vue en islas **sin** renunciar a nada.

</div>

---
layout: center
---

# 🏆 Decisión

## Build tool: **Astro**

## Modelo de renderizado: **SSG con islas (hidratación selectiva)**

<blockquote class="mt-6 text-left">
"Rendering the majority of your page to fast, static HTML with smaller 'islands' of JavaScript added when interactivity or personalization is needed."
</blockquote>

<div class="mt-2 text-sm opacity-60">
— Astro Docs, Islands Architecture
</div>

---
transition: slide-up
---

# Por qué Astro + SSG (1/2)

<div v-click>

## 1. Es el modelo exacto del problema

> "HTML estático por defecto; JavaScript se carga solo para los componentes que lo necesitan."

Las 8 lecciones son HTML puro. Los simuladores se marcan con `client:load` y se hidratan **solo ellos**. Cero JS para el resto.

</div>

<div v-click>

## 2. Simple por diseño

> "Puedes construir un sitio 'Hello World' en Astro con solo HTML y CSS."

`.astro` es un **superset de HTML**: cualquier HTML válido es Astro válido. Menos conceptos que Next.js (App Router, Server/Client Components) o Rspack.

</div>

---
transition: slide-up
---

# Por qué Astro + SSG (2/2)

<div v-click>

## 3. Se despliega en cualquier lado

Build estático → carpeta `dist` → guías oficiales de **GitHub Pages, Netlify, Vercel** (+30 hosts). Sin servidor. Coincide con los `netlify.toml` / `vercel.json` que ya existen en el repo.

</div>

<div v-click>

## 4. Resuelve la tensión Slidev ↔ sitio

Astro es **agnóstico de UI**: React y Vue, incluso en la misma página. Los widgets pueden quedar en Vue (como hoy) o migrarse a React (como propone el README) **sin reescribir el sitio**.

</div>

<div v-click>

## 5. SSG > SPA para contenido

Contenido en el HTML inicial (mejor first paint y SEO), cero dependencia de JS para leer una lección, y el widget se hidrata solo cuando se necesita.

</div>

---
layout: two-cols
---

# Qué pasa con lo que ya existe

<div class="mt-4">

### Lecciones `lessons/*.html`

- HTML válido = Astro válido
- Se portan a `.astro` (o `.mdx`) con su `style.css`
- Nav e índice los da el framework

</div>

<div class="mt-8">

### Deck Slidev `pwm-presentation/`

- Sigue siendo Slidev (Vue, Vite)
- Los componentes `.vue` se pueden **reutilizar como islas** en Astro hoy
- Migrar a React es opcional y no bloquea nada

</div>

::right::

<div class="mt-24 ml-4 p-6 bg-gray-800/50 rounded-lg">

### Diagrama de decisión

```
Lecciones HTML ──► páginas .astro (SSG)
Simuladores Vue ──► islas Vue (client:load)
         │
         └─ (opcional) React
                        │
Slidev deck ──► sigue en Slidev, comparte componentes
```

</div>

---
layout: center
---

# Prototipo

<div class="mt-6 p-6 bg-gray-800/50 rounded-lg text-left">

Un mini sitio Astro con:

- 1 **página de lección estática** (contenido real de la lección 0001)
- 1 **simulador PWM interactivo** como isla React (`client:load`)
- Build estático → carpeta `dist` lista para subir

</div>

<div class="mt-8 text-lg opacity-80">
Repositorio: <b>pwm-tooling-decision</b> → `prototype/`
</div>

---
transition: fade-out
---

# Próximos pasos

<div v-click>

1. **Validar el prototipo** en la próxima reunión
2. **Ticket 005** — arquitectura del sitio: landing, índice, navegación entre lecciones
3. **Ticket 003** — decidir Vue vs React para los widgets compartidos
4. **Ticket 004** — hosting definitivo (GitHub Pages / Netlify / Vercel)

</div>

<div v-click class="mt-8 p-4 bg-green-900/30 rounded-lg border border-green-500/30">

**Build plan**: Astro + SSG como decisión base, investigaciones restantes definen el resto.

</div>

---
layout: end
---

# ¡Gracias!

<div class="text-xl mt-8 opacity-80">

¿Preguntas sobre Astro + SSG?

</div>

<div class="mt-8 text-sm opacity-60">

Fuentes: Astro Docs (islands, why-astro, deploy) · Vite Docs · Next.js Static Exports · VitePress Docs · Rspack Docs · Eleventy Docs · React Docs · Slidev Docs
</div>
