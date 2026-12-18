# InduLav · Catálogo de repuestos con asistente IA

Prueba técnica para **Lavanti** (Desarrollador Full Stack Junior).
E-commerce simulado de **repuestos para lavandería industrial** (lavadoras y secadoras
de 18 a 52 kg) con stock conectado a Supabase, panel de gestión
de inventario y un asistente con la API de Gemini que responde con datos reales del catálogo.

**Stack:** Vue 3 · TypeScript · Tailwind CSS 4 · Supabase · Gemini · Vercel

**App en vivo:** <https://co-indulav.vercel.app> · **Repositorio:** <https://github.com/Emanuelsc1215/co_indulav>

![Portada de InduLav](docs/screens/01-portada.jpg)

📘 **Documentación técnica y funcional:** [docs/DOCUMENTACION.md](docs/DOCUMENTACION.md) · [descargar en PDF](docs/InduLav-Documentacion-Tecnica.pdf) (arquitectura, modelo de datos, API, asistente, seguridad, guía de uso y despliegue).

## Funcionalidades

### Lo que pedía la prueba

| Requisito                          | Implementación                                                                                                                   |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Catálogo con búsqueda y categorías | `/`: plano interactivo, índice por sistema, búsqueda con debounce, filtro por categoría, filtros en la URL (se pueden compartir) |
| Stock visible                      | Estado `disponible / bajo / agotado` calculado con una única regla compartida front/back                                         |
| Salida o ajuste de inventario      | `/admin/inventario`: entrada, salida o ajuste por conteo, con motivo obligatorio                                                 |
| Registro de cambios                | `/admin/movimientos`: historial de auditoría inmutable                                                                           |
| Chatbot con Gemini                 | Asistente con _function calling_: consulta el catálogo en Supabase en lugar de inventar precios                                  |

### Lo que se añadió por encima

| Mejora                     | Detalle                                                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cotización simulada        | "Agregar a cotización" desde tarjetas, ficha y chat. Cantidades limitadas por el stock real, subtotal + IVA 19 %, envío por WhatsApp y documento imprimible `/cotizacion` (PDF desde el navegador). Se guarda en el navegador. |
| Asistente con contexto     | Sabe qué ficha estás viendo ("¿esta pieza sirve para 24 kg?"), responde con tarjetas de producto (foto, precio, stock y botón para cotizar) y escribe la respuesta progresivamente.                                            |
| 24 repuestos con render 3D | Cada pieza tiene su render de estudio (materiales físicos, sombras suaves y oclusión ambiental GTAO).                                                                                                                          |
| Existencias en vivo        | El catálogo se refresca al volver a la pestaña y cada 45 s; la portada muestra referencias, unidades y piezas por reponer.                                                                                                     |
| Calidad                    | 53 pruebas automáticas (servicios, esquemas, cotización), CI con typecheck + lint + formato + build, 404 con marca y accesibilidad (foco, `aria-live`, `prefers-reduced-motion`).                                              |

| Catálogo                                      | Ficha de producto                             |
| --------------------------------------------- | --------------------------------------------- |
| ![Catálogo](docs/screens/02-catalogo.jpg)     | ![Ficha](docs/screens/03-ficha.jpg)           |
| **Cotización**                                | **Panel de inventario**                       |
| ![Cotización](docs/screens/04-cotizacion.jpg) | ![Inventario](docs/screens/06-inventario.jpg) |

## Identidad y diseño

InduLav se diseñó como una marca completa, no solo como una pantalla:

- **Logos** (`public/brand`, 14 variantes SVG con el texto convertido a curvas): horizontal, vertical,
  símbolo, monograma, icono de app, placa de servicio y sello. Se generan con
  `node scripts/build-brand.mjs`. Guía visual en `/marca`.
- **Imágenes de producto** (`public/parts/*.webp`): renders de estudio de las 24 piezas, modelados en
  three.js (`scripts/render`) y fotografiados con Chrome sin cabeza (`node scripts/build-renders.mjs`).
  Cada ficha incluye además el **plano técnico** SVG (`public/parts/plano`,
  `scripts/build-illustrations.mjs`). El **plano de portada** interactivo sale de
  `scripts/build-plano.mjs` para que SVG y puntos nunca se desalineen.
- **Sistema**: verde de plano + un único amarillo de señal. Tipografía: Spectral (titulares),
  Schibsted Grotesk (interfaz) y Geist Mono (datos). Esquinas de 2–6 px, movimiento con curvas
  _ease-out_ y respeto a `prefers-reduced-motion`.

## Arquitectura

```
Navegador (Vue)  ──►  /api/* (funciones serverless de Vercel)  ──►  Supabase (Postgres)
                                       │
                                       └──►  Gemini (function calling → catálogo)
```

El navegador **nunca** habla directamente con Supabase ni con Gemini: las claves
(`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) solo existen en el servidor.

```
api/                 Endpoints HTTP (uno por archivo, convención de Vercel)
server/
  services/          Lógica de negocio. No sabe nada de HTTP ni de Supabase
  repositories/      Única capa que habla con Supabase (interfaces + implementación)
  lib/               HTTP, errores, cliente Supabase, adaptador de Gemini
  container.ts       Composición de dependencias (inyección manual)
shared/              Esquemas Zod y tipos compartidos front ↔ back
src/
  features/          catalog · inventory · assistant · admin
  stores/            Estado compartido (Pinia)
supabase/
  migrations/        Esquema versionado (tablas, RLS, función adjust_stock)
  seed.sql           24 repuestos de ejemplo
```

### Decisiones

- **Funciones serverless por dominio en vez de microservicios.** Se mantiene la
  separación de responsabilidades (catálogo, inventario, asistente) sin el coste
  operativo de desplegar servicios independientes fuera del stack pedido. Los
  servicios dependen de interfaces, así que extraer uno a un servicio propio no
  cambiaría su lógica.
- **El stock solo cambia vía `adjust_stock()` (Postgres).** Bloquea la fila
  (`FOR UPDATE`), valida que el stock no quede negativo y registra el movimiento
  en la misma transacción. Dos ventas simultáneas no pueden descuadrar el inventario.
- **Base de datos endurecida** (`20261218000000_hardening_and_search.sql`): el historial de
  `stock_movements` es de solo anexar (triggers), no se puede borrar un producto con movimientos,
  el stock solo se modifica desde `adjust_stock()` (trigger de guarda), una restricción valida la
  aritmética de cada movimiento y la búsqueda usa una columna `search_text` sin acentos con índice
  trigram (`pg_trgm`), de modo que "valvula" encuentra "Válvula".
- **RLS activado.** El rol público solo puede leer el catálogo; movimientos y
  registros del asistente solo son accesibles desde el backend.
- **Validación compartida.** Los mismos esquemas Zod validan en el formulario
  (feedback inmediato) y en la API (fuente de verdad).
- **Asistente con herramientas, no con el catálogo pegado en el prompt.** Gemini
  llama a `search_products`, `get_product` y `list_categories`; los resultados
  vienen de la base de datos. Cada conversación queda registrada en `assistant_logs`.
- **Errores uniformes.** Toda la API responde `{ error: { code, message, details? } }`;
  los errores inesperados se registran en el servidor y nunca se filtran al cliente.
- **Sin login**, como indica la prueba: el panel `/admin` es de demostración.
  En producción iría detrás de Supabase Auth con un rol de administrador.

## Seguridad

- **Secretos solo en el servidor.** `SUPABASE_SERVICE_ROLE_KEY` y `GEMINI_API_KEY` se leen en `/api`
  (sin prefijo `VITE_`); el navegador nunca habla con Supabase ni con Gemini. El bundle se revisó
  buscando las claves reales: sin coincidencias.
- **Cabeceras** (`vercel.json`): CSP estricta (`script-src 'self'`, sin `<style>` ni scripts en línea,
  `frame-ancestors 'none'`), `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`,
  COOP y HSTS. Probada contra la build real: cero violaciones, incluido el chat.
- **Validación en el borde.** Zod en cada endpoint; cuerpo JSON máximo de 32 KB (413); mensajes del
  chat de 1.000 caracteres y 20 turnos; categoría y referencia con formato estricto; consultas
  parametrizadas (nunca SQL armado con texto del usuario).
- **Límite de uso** (`server/lib/rate-limit.ts`): 8 consultas/min por IP al asistente (más un tope
  global de 60/min que protege la cuota de Gemini) y 30 ajustes/min por IP. Es en memoria, por
  instancia: frena abusos básicos; un límite exacto necesitaría un almacén compartido.
- **Asistente acotado por diseño.** El modelo solo tiene herramientas de **lectura** del catálogo:
  no puede escribir stock, ejecutar SQL ni ver claves, movimientos o registros, porque nada de eso
  entra en su contexto. Su respuesta se muestra como texto plano (nunca `v-html`).
  `node scripts/probe-assistant.mjs` lanza 16 casos (funcionamiento, extracción del prompt, claves,
  SQL, escritura de stock, rol falso, historial falsificado, descuentos inventados…) y falla si
  detecta una fuga. Última ejecución: 16/16, 0 fugas.
- **Base de datos**: RLS, permisos mínimos y triggers de protección (ver arriba).
  `supabase/checks/verify_security.sql` permite comprobarlo en el SQL Editor.
- **Errores**: los inesperados se registran en el servidor y el cliente solo recibe un mensaje genérico.
- **Dependencias**: `npm audit --omit=dev` sin vulnerabilidades (las avisadas son solo de pruebas).
- **Pendiente por diseño**: sin login (lo pide la prueba), el panel `/admin` y `/api/inventory/adjust`
  son públicos. En producción irían tras Supabase Auth con rol de administrador.

## Puesta en marcha

```bash
npm install
cp .env.example .env      # completa las claves
npm run dev               # http://localhost:5173 (incluye /api)
```

Base de datos: crea un proyecto en Supabase y ejecuta, en el SQL Editor,
`supabase/migrations/*.sql` y luego `supabase/seed.sql`
(o con la CLI: `supabase link` + `supabase db push`).

Regenerar los recursos gráficos:

```bash
node scripts/build-brand.mjs && node scripts/build-illustrations.mjs && node scripts/build-plano.mjs
node scripts/build-renders.mjs   # requiere Chrome instalado
```

## Calidad

```bash
npm run check   # typecheck + lint + formato + tests
```

- TypeScript `strict` + `noUncheckedIndexedAccess`
- ESLint con reglas _type-aware_ y Prettier
- Vitest: esquemas, mapeo de errores, saneado de búsquedas y servicios (con dobles de prueba)
- GitHub Actions ejecuta todo en cada push y pull request
