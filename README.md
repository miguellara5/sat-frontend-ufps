# SAT — Frontend (Monolito)

Interfaz web del **Sistema de Alertas Tempranas (SAT)** de la UFPS.  
Aplicación React 19 + Vite + TypeScript, organizada como **monolito** (migración desde arquitectura microfrontend).

---

## Arquitectura

```
Browser
  └── sat-frontend :3000
        └── /api/* ──► gateway-service :8090
                            ├── auth-service       :8080
                            ├── student-service    :8082
                            ├── alerts-service     :8085
                            ├── followup-service   :8083
                            └── sia-integration    :8081
```

Todos los llamados de API pasan por el **gateway** en `/api/*`.  
En desarrollo, el proxy de Vite redirige automáticamente `/api/*` → `VITE_API_BASE_URL`.

---

## Stack

| Tecnología | Versión |
|---|---|
| React | 19 |
| Vite | 8 |
| TypeScript | 5 |
| Tailwind CSS | 4 (tokens `@theme`) |
| Zustand | 5 — estado de autenticación |
| TanStack Query | 5 — fetching y caché |
| Axios | 1 — cliente HTTP único (`apiClient`) |
| react-hook-form + zod | validación de formularios |
| react-hot-toast | notificaciones |

---

## Requisitos previos

- **Node.js** ≥ 20  
- **pnpm** ≥ 9 (o npm ≥ 10)  
- El **gateway-service** corriendo en `http://localhost:8090`

---

## Instalación y desarrollo local

```bash
# Instalar dependencias
pnpm install        # o: npm install

# Copiar variables de entorno
cp .env.example .env.development

# Iniciar servidor de desarrollo
pnpm dev            # o: npm run dev
```

> El servidor arranca en **http://localhost:3001** si el 3000 está ocupado.  
> El proxy de Vite redirige `/api/*` → `VITE_API_BASE_URL` (gateway).

---

## Variables de entorno

| Variable | Desarrollo | Descripción |
|---|---|---|
| `VITE_API_BASE_URL` | `http://3.21.91.197` | URL base del gateway (sin puerto; nginx maneja el ruteo) |
| `VITE_GOOGLE_CLIENT_ID` | `""` | Client ID OAuth2 Google (vacío = sin botón Google) |

En producción estas variables se pasan como `ARG` al `docker build`.

---

## Login con Google

El botón "Iniciar sesión con Google" solo aparece si `VITE_GOOGLE_CLIENT_ID` tiene valor.

**Flujo:**
1. Frontend redirige a Google con `redirect_uri=<origin>/login/estudiante/google-callback`
2. Google devuelve un `code`
3. Frontend llama `POST /api/v1/auth/google` con `{ code, redirectUri }`
4. Backend canjea el código por tokens usando `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`
5. Solo se aceptan correos `@ufps.edu.co`

**Requisitos para habilitarlo:**
1. En [Google Cloud Console](https://console.cloud.google.com) → Credenciales → tu OAuth Client, agregar URI autorizado:
   ```
   http://3.21.91.197/login/estudiante/google-callback
   ```
2. Agregar secreto `VITE_GOOGLE_CLIENT_ID` en GitHub → Settings → Secrets → Actions
3. En EC2 (`/opt/sat/.env`), agregar:
   ```
   GOOGLE_CLIENT_ID=TU_CLIENT_ID.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-XXXXXXXX
   ```

---

## CI/CD (GitHub Actions)

El pipeline se dispara automáticamente en cada push a `main`.

### Flujo del pipeline

```
push a main
  └── 🧪 Lint & TypeCheck (npm ci + eslint + tsc --noEmit)
        └── 🐳 Docker Build & Push ECR (sat/frontend:latest)
              └── 🚀 Deploy en EC2 (SSH → docker run + nginx reload)
```

### Secretos requeridos en GitHub

| Secreto | Descripción |
|---|---|
| `AWS_ACCESS_KEY_ID` | Credencial AWS para push a ECR |
| `AWS_SECRET_ACCESS_KEY` | Credencial AWS para push a ECR |
| `EC2_HOST` | IP de la instancia EC2 (`3.21.91.197`) |
| `EC2_SSH_KEY` | Clave privada PEM para SSH al servidor |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google OAuth |

Configurar en: **https://github.com/andersondrillsoft/sat-frontend/settings/secrets/actions**

### Deploy manual

En **Actions → SAT Frontend – CI/CD AWS EC2 → Run workflow** → seleccionar rama → Run.

---

## Despliegue en producción

**URL:** `http://3.21.91.197`

El contenedor corre en el puerto `3000` interno y nginx del host hace proxy `80 → 3000`.  
La imagen se publica en Amazon ECR: `207189555812.dkr.ecr.us-east-1.amazonaws.com/sat/frontend`.

```bash
# Build manual (sin CI/CD)
docker build \
  --build-arg VITE_GOOGLE_CLIENT_ID="TU_CLIENT_ID" \
  -t sat-frontend .

docker run -d --name sat-frontend \
  -p 3000:80 \
  -e GATEWAY_HOST=gateway-service \
  --network sat-net \
  sat-frontend
```

| Ruta | Acceso | Descripción |
|---|---|---|
| `/login` | Público | Redirige a `/login/admin` |
| `/login/admin` | Público | Login para administrativos |
| `/login/estudiante` | Público | Login para estudiantes/docentes |
| `/dashboard` | Autenticado | Resumen de alertas tempranas |
| `/estudiantes` | Autenticado | Listado de estudiantes con nivel de riesgo |
| `/estudiantes/:codigo` | Autenticado | Perfil académico + historial por semestre |
| `/seguimiento` | ADMIN, PSICOLOGO, MEDICO, TUTOR, COORDINADOR | Bitácora de seguimiento |
| `/seguimiento/nuevo` | ADMIN, PSICOLOGO, MEDICO, TUTOR, COORDINADOR | Nueva entrada de seguimiento |
| `/alertas` | Autenticado | Listado detallado de alertas |
| `/alertas/:id` | Autenticado | Detalle de una alerta |

---

## Roles

| Rol | Descripción |
|---|---|
| `ADMIN` | Acceso completo |
| `VICERRECTOR` | Acceso a dashboard y estudiantes |
| `PSICOLOGO` | Acceso a seguimiento psicológico |
| `MEDICO` | Acceso a seguimiento médico |
| `TUTOR` | Acceso a tutoría y seguimiento |
| `COORDINADOR` | Gestión de coordinación |
| `DOCENTE` | Solo lectura |
| `ESTUDIANTE` | Solo perfil propio |

---

## Despliegue con Docker

```bash
# Construir y levantar
docker build \
  --build-arg VITE_API_BASE_URL=http://localhost:8090 \
  -t sat-frontend .

docker run -p 3000:80 sat-frontend
```

O con Docker Compose junto al backend:

```bash
# Desde sat_alertas_tempranas_MR/ (raíz del proyecto)
docker compose -f docker-compose.aws.yml up --build
```

Nginx del contenedor hace proxy de `/api/*` → `gateway-service:8090` (variable `GATEWAY_HOST`).

---

## Estructura de archivos

```
sat-frontend/
├── Dockerfile
├── nginx.conf
├── .env.example
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                  # Tokens CSS (Material Design 3 × UFPS)
    ├── store/
    │   └── authStore.ts           # Zustand — JWT, roles, sesión
    ├── lib/
    │   └── axios.ts               # apiClient único apuntando al gateway
    ├── routes/
    │   ├── AppRoutes.tsx          # Todas las rutas de la aplicación
    │   └── PrivateRoute.tsx       # Guardia: token + expiración + roles
    ├── layouts/
    │   └── MainLayout.tsx         # Sidebar con navegación por rol
    └── features/
        ├── auth/
        │   ├── pages/
        │   │   ├── LoginPage.tsx         # Redirección a /login/admin
        │   │   ├── LoginAdminPage.tsx    # Formulario email + contraseña
        │   │   └── LoginEstudiantePage.tsx # Código + contraseña + Google
        │   └── services/authService.ts  # POST /api/auth/login, parseJwt
        ├── dashboard/
        │   └── pages/DashboardPage.tsx  # Stats + tabla AlertasTempranas
        ├── students/
        │   └── pages/
        │       ├── StudentsListPage.tsx   # GET /api/estudiantes
        │       └── StudentProfilePage.tsx # GET /api/estudiantes/:codigo
        ├── seguimiento/
        │   └── pages/
        │       ├── FollowupListPage.tsx  # GET /api/binnacle/:codigo
        │       └── FollowupFormPage.tsx  # POST /api/binnacle
        └── alerts/
            ├── pages/
            │   ├── AlertasListPage.tsx
            │   └── AlertaDetallePage.tsx
            ├── components/
            ├── hooks/
            └── services/
```

---

## Diseño (Sistema de Diseño UFPS)

- **Color primario:** `#a7000a` (rojo institucional UFPS)
- **Superficie base:** `#fff8f7`
- **Tipografía:** Manrope (titulares) + Inter (cuerpo)
- **Iconos:** Material Symbols Outlined
- **Principio "No-Line Rule":** sin bordes visibles, jerarquía por capas `surface-container-*`

