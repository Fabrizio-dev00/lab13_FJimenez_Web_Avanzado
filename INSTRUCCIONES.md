# Lab 13 — NextAuth.js (Google + GitHub + Credenciales)

App Next.js con autenticación mediante **Google**, **GitHub** y **Credenciales**
(registro con bcrypt y bloqueo tras 5 intentos fallidos). Protección de rutas con
middleware y almacenamiento de usuarios en **Postgres (Neon)** vía Prisma.

## 1. Credenciales que debes pegar

### `.env.local`
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_ID=...
GITHUB_SECRET=...
```
`NEXTAUTH_URL` y `NEXTAUTH_SECRET` ya están generados.

### `.env`
```
DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
```

### Dónde sacar cada una
- **Google**: Google Cloud Console → APIs y servicios → Credenciales → Crear ID de
  cliente OAuth (tipo "Aplicación web").
  - Orígenes JS autorizados: `http://localhost:3000`
  - URI de redirección: `http://localhost:3000/api/auth/callback/google`
- **GitHub**: GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
  - Homepage URL: `http://localhost:3000`
  - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
- **Neon**: https://neon.tech → crea un proyecto gratis → copia la *connection string*.

## 2. Crear las tablas en la base de datos
Una vez pegado el `DATABASE_URL`:
```
npx prisma db push
```

## 3. Ejecutar
```
npm run dev
```
Abrir http://localhost:3000

## 4. Probar
- Registro: http://localhost:3000/register (crea usuario, hash bcrypt en BD).
- Login con credenciales, Google o GitHub: http://localhost:3000/signIn
- Bloqueo: falla la contraseña 5 veces → cuenta bloqueada 15 min.
- Rutas protegidas: `/dashboard` y `/profile` redirigen a `/signIn` si no hay sesión.

## 5. Despliegue en Vercel (para la TAREA)
1. Sube el proyecto a un repo de GitHub.
2. Importa el repo en vercel.com.
3. En Vercel → Settings → Environment Variables, agrega TODAS las variables
   (`DATABASE_URL`, `NEXTAUTH_SECRET`, `GOOGLE_*`, `GITHUB_*`) y
   `NEXTAUTH_URL=https://TU-APP.vercel.app`.
4. En Google y GitHub, añade las callback de producción:
   - `https://TU-APP.vercel.app/api/auth/callback/google`
   - `https://TU-APP.vercel.app/api/auth/callback/github`

## Detalles de implementación
- `src/lib/auth.ts` — configuración de NextAuth (3 proveedores + lógica de bloqueo).
- `src/app/api/register/route.ts` — registro con `bcrypt.hash`.
- `src/middleware.ts` — protección de `/dashboard` y `/profile`.
- `prisma/schema.prisma` — modelo `User` (email único, hash, `failedAttempts`, `lockedUntil`).
- Política de bloqueo: 5 intentos → 15 min bloqueado (constantes en `src/lib/auth.ts`).
