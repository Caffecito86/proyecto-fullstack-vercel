# Bitácora de cambios

## [PA4] – Evolución del proyecto de la PA2
- Se migró el dominio "estudiantes/cursos" de la PA2 a un sistema de **gestión de cursos y matrículas** (cursos = productos, matrículas = pedidos, estudiantes = usuarios con rol `cliente`).
- Backend reescrito en **TypeScript** con estructura `controllers / models / routes / middleware / config`.
- Se reemplazó la conexión con URI fija en código por **variables de entorno** (`.env`, `.env.example`).
- Se añadieron **registro / login con bcrypt + JWT**, roles `admin` y `cliente`, y rutas protegidas.
- Validación de datos en backend con **Zod** y manejo centralizado de errores.
- Control de **cupos** al matricular y reversión al cancelar; transiciones de estado válidas.
- Panel administrativo rehecho en **Angular 16** (standalone, formularios reactivos, interceptor JWT, guards).
- Nueva tienda para clientes en **Next.js + React** (Context API para sesión y carrito, ISR, metadata SEO).
- Eliminado: seed duplicado de `app.js`, CORS abierto (`cors()` sin restricciones) y `servidor-express/` (carpeta redundante de la PA2).
