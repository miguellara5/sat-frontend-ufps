# SAT Frontend — Sistema de Alertas Tempranas

**Universidad Francisco de Paula Santander (UFPS)**  
Interfaz de usuario del Sistema de Alertas Tempranas de Deserción Estudiantil.

---

## Stack Tecnológico

| Tecnología | Versión | Uso |
|-----------|---------|-----|
| React | 19 | Librería de UI |
| TypeScript | 5.9 | Tipado estático |
| Vite | 8 | Bundler y servidor de desarrollo |
| Tailwind CSS | 4 | Utilidades CSS |
| TanStack Query | 5 | Estado del servidor y caché |
| Zustand | 5 | Estado global (auth, sesión) |
| React Router DOM | 7 | Enrutamiento SPA |
| React Hook Form + Zod | 7 / 4 | Formularios con validación |
| Axios | 1 | Cliente HTTP |

---

## Requisitos

- Node.js 20 LTS o superior
- pnpm 9+

```bash
npm install -g pnpm
```

---

## Quick Start

```bash
# Instalar dependencias
pnpm install

# Desarrollo con hot reload (puerto 3000)
pnpm dev

# Build de producción
pnpm build

# Preview del build de producción
pnpm preview
```

La app corre en **http://localhost:3000** en modo desarrollo.

> **Importante:** El frontend espera que el `gateway-service` esté corriendo en `http://localhost:8090`. Si el backend no está disponible, el sistema activa automáticamente el **modo mock** con datos de prueba.

---

## Arquitectura del Frontend

```
sat-frontend/
├── src/
│   ├── features/              # Módulos por dominio funcional
│   │   ├── auth/              # Login, Google OAuth, callback
│   │   ├── materias/          # Materias, estudiantes, perfil académico
│   │   ├── director/          # Vista Director de Programa
│   │   ├── dashboard/         # Dashboard Vicerrector, Psicólogo, Médico
│   │   ├── seguimiento/       # Bitácora de seguimiento
│   │   ├── perfil/            # Perfil del usuario autenticado
│   │   └── admin/             # Gestión de usuarios (Admin)
│   ├── layouts/               # RootLayout, AuthLayout, DashboardLayout
│   ├── routes/                # AppRoutes, PrivateRoute, RoleRoute
│   ├── store/                 # authStore (Zustand)
│   ├── lib/                   # axios.ts (instancias API)
│   └── components/            # Componentes reutilizables
├── public/
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

---

## Roles y Acceso

| Rol | Ruta principal | Acceso |
|-----|---------------|--------|
| `DOCENTE` / `COORDINADOR` | `/materias` | Materias asignadas, estudiantes, postulaciones |
| `DIRECTOR` | `/director/inicio` | Dashboard del programa, postulaciones, reportes |
| `VICERRECTOR` | `/dashboard` | Dashboard institucional, usuarios, postulados |
| `PSICOLOGO` | `/dashboard` + `/psicologo/casos` | Casos asignados, bitácora, agendamiento de citas |
| `MEDICO` | `/dashboard` | Dashboard de bienestar |

---

## Semáforo de Riesgo Académico

El sistema clasifica estudiantes según promedio de notas definitivas:

| Nivel | Color | Criterio |
|-------|-------|---------|
| Sin riesgo | 🟢 Verde | Promedio ≥ 3.5 y sin AC012 |
| Leve | 🟡 Amarillo | Promedio 3.0 – 3.49, o matriculado en AC012 |
| Moderado | 🟠 Naranja | Promedio 2.5 – 2.99 |
| Crítico | 🔴 Rojo | Promedio < 2.5 |

*Algoritmo implementado en `RiskCalculatorService.java` (alerts-service, capa Domain Model). Umbrales derivados del modelo estadístico UDES 2022.*

---

## Modo Mock

Cuando el backend no está disponible, el frontend activa automáticamente el modo mock:

- Las llamadas a `http://localhost:8090` fallan → se usan datos locales generados
- Credenciales de demo en modo mock: `admin` / `admin123`
- Los datos mock incluyen ~40 estudiantes en 4 programas de ingeniería

---

## Variables de Entorno

Crea un archivo `.env.local` en la raíz del frontend:

```env
# URL del gateway (por defecto apunta al gateway local)
VITE_GATEWAY_URL=http://localhost:8090
```

---

## Credenciales de Prueba (backend activo)

Contraseña para todos los usuarios: **`Sat2024!`**

| Correo | Rol |
|--------|-----|
| `admin@ufps.edu.co` | ADMIN |
| `luis.fuentes@ufps.edu.co` | DIRECTOR — Sistemas (2118) |
| `gloria.mendez@ufps.edu.co` | DIRECTOR — Civil (2119) |
| `carolina.vasquez@ufps.edu.co` | PSICOLOGO |
| `rodrigo.leal@ufps.edu.co` | TUTOR / DOCENTE |
| `ricardo.florez@ufps.edu.co` | VICERRECTOR |
| `nathalia.cardenas@ufps.edu.co` | MEDICO |
| `amparo.suarez@ufps.edu.co` | COORDINADOR |

---

## Build de Producción (Docker)

El frontend en producción se sirve desde Nginx en el puerto **80**:

```bash
# Con docker compose (incluye todos los servicios)
docker compose -f docker-compose.aws.yml up -d
# Frontend disponible en http://localhost:80
```

---

## Estructura de la API (via Gateway)

Todas las peticiones van a través del `gateway-service` en `:8090`:

| Prefijo | Servicio destino |
|---------|-----------------|
| `/api/auth/**` | auth-service :8080 |
| `/api/alertas/**` | alerts-service :8084 |
| `/api/estudiantes/**` | student-service :8082 |
| `/api/binnacle/**` | followup-service :8083 |
| `/api/postulaciones/**` | followup-service :8083 |
| `/api/sia/**` | sia-integration-service / mock-sia :8081 |

---

## Google OAuth 2.0

El callback de Google OAuth está configurado en la ruta:

```
http://localhost:3000/login/estudiante/google-callback
```

Configurar esta URI en Google Cloud Console → APIs y Servicios → Credenciales → URI de redirección autorizadas.

---

## Documentación relacionada

- [Arquitectura del sistema](../sat_alertas_tempranas_MR/docs/ARQUITECTURA.md)
- [Manual de instalación del backend](../sat_alertas_tempranas_MR/docs/MANUAL_INSTALACION.md)
- [Modelo de datos MongoDB](../sat_alertas_tempranas_MR/docs/MODELO_DATOS.md)
- [Lógica de cálculo de riesgo](../sat_alertas_tempranas_MR/docs/LOGICA_RIESGO.md)
- [Manual de usuario completo](../sat_alertas_tempranas_MR/docs/MANUAL_USUARIO.md)
- [Flujos de negocio por rol](../sat_alertas_tempranas_MR/docs/FLUJOS_NEGOCIO.md)
