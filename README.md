# Proyecto Full Stack – Gestión de Cursos y Matrículas

Plataforma con **dos interfaces** (Angular 16 para administración y Next.js/React para clientes) que consumen **el mismo backend** (Node.js + Express) y **la misma base de datos** (MongoDB).

| Capa | Tecnología |
|---|---|
| Panel administrativo | Angular 16 + TypeScript (formularios reactivos, HttpClient, guards, interceptor) |
| Tienda de clientes | React 18 + Next.js 14 (App Router) + TypeScript, Context API |
| Backend | Node.js + Express + TypeScript, Mongoose, JWT, bcrypt, Zod, Helmet |
| Base de datos | MongoDB (local o Atlas) |

## Estructura

```
PROYECTO-FULLSTACK/
├── backend/            API REST (src/controllers, models, routes, middleware, config)
├── frontend-angular/   Panel administrativo (src/app/components, services, guards, interceptors)
├── frontend-nextjs/    Tienda de clientes (app, components, services, context)
├── CHANGELOG.md
└── README.md
```

## Ejecución local

Requisitos: Node.js 18+ y MongoDB local (o una cadena de conexión de Atlas).

### 1) Backend
```bash
cd backend
npm install
cp .env.example .env        # edita MONGO_URI y JWT_SECRET
npm run seed                # crea admin, cliente demo y cursos de prueba
npm run dev                 # http://localhost:3001
```
Usuarios de prueba (creados por el seed):
- Admin: `admin@demo.com` / `Admin123*`
- Cliente: `cliente@demo.com` / `Cliente123*`

### 2) Panel Angular (http://localhost:4200)
```bash
cd frontend-angular
npm install
npm start
```
La URL de la API está en `src/environments/environment.ts`.

### 3) Tienda Next.js (http://localhost:3000)
```bash
cd frontend-nextjs
npm install
cp .env.example .env.local
npm run dev
```

## Endpoints principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register` | Público (crea rol `cliente`) |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/cursos?q=&categoria=` | Público (solo activos; admin puede usar `todos=true`) |
| GET | `/api/cursos/categorias` | Público |
| GET | `/api/cursos/:id` | Público |
| POST / PUT / DELETE | `/api/cursos[/:id]` | Admin |
| POST | `/api/matriculas` | Cliente |
| GET | `/api/matriculas/mias` | Cliente |
| GET | `/api/matriculas?estado=` | Admin |
| GET | `/api/matriculas/:id` | Dueño o admin |
| PATCH | `/api/matriculas/:id/estado` | Admin (cualquier transición válida) / Cliente (solo cancelar la suya si está pendiente) |
| GET / POST / PUT / DELETE | `/api/usuarios` | Admin |
| GET | `/api/dashboard` | Admin |

Estados de matrícula: `pendiente → confirmada → completada`, y `cancelada` desde pendiente/confirmada.

## Seguridad aplicada
- Contraseñas con **bcrypt** (10 rondas) y nunca devueltas por la API (`select: false`).
- **JWT** con expiración (`JWT_EXPIRES_IN`), rutas protegidas y autorización por rol en el backend.
- Validación con Zod (backend) y formularios reactivos / validación manual (frontends).
- Variables de entorno (`.env` fuera de Git, `.env.example` sin credenciales).
- **CORS** restringido a los orígenes de `CORS_ORIGINS`, `helmet` y límite de intentos en `/api/auth`.
- El registro público nunca crea administradores.

## Despliegue

1. **MongoDB Atlas**: crea un cluster gratuito, un usuario de base de datos y permite el acceso de red (`0.0.0.0/0` o las IP de Render). Copia la cadena `mongodb+srv://...`.
2. **Backend en Render** (Web Service, directorio raíz `backend`):
   - Build: `npm install && npm run build`
   - Start: `npm start`
   - Variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `CORS_ORIGINS=<url-angular>,<url-nextjs>`
   - Para cargar datos iniciales ejecuta una vez `npm run seed:prod` (Shell de Render) o corre `npm run seed` en local apuntando a Atlas.
3. **Next.js en Vercel** (directorio raíz `frontend-nextjs`): variable `NEXT_PUBLIC_API_URL=https://<backend>.onrender.com/api`.
4. **Angular en Vercel** (directorio raíz `frontend-angular`): edita `src/environments/environment.prod.ts` con la URL del backend. Build: `npm run build`, directorio de salida: `dist/frontend-angular`. Añade un `vercel.json` con una regla de reescritura a `/index.html` para el enrutamiento SPA:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```
5. Actualiza `CORS_ORIGINS` en Render con las URL finales y prueba login, CRUD y matrícula en producción.

## Contenidos del curso aplicados
T01–T02 TypeScript (tipos, interfaces, genéricos) · T03–T04 Angular (componentes, formularios, HttpClient) · T05–T06 Express y Mongoose · T07 JWT/bcrypt/roles · T09–T11 React, Context API y sesiones · T12 Next.js (ISR, metadata, `next/font`) · T13–T14 producción y despliegue · T15 buenas prácticas.
