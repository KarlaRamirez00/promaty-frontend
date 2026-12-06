# Promaty — Frontend

Frontend de Promaty: sistema de gestión de solicitudes para el ciclo de vida del colaborador,
desarrollado para una empresa del rubro construcción, como Proyecto de Título (CAPSTONE).

Descripción completa del proyecto, arquitectura e integrantes en el repositorio de evidencias
académicas: [CAPSTONE_003V](https://github.com/KarlaRamirez00/CAPSTONE_003V).

## Funcionalidades

- **Inicio de sesión y seguridad:** primer ingreso con clave temporal, recuperación de contraseña, bloqueo tras
  intentos fallidos con cuenta regresiva y cierre de sesión cuando se revoca el acceso.
- **Control de acceso:** menús y botones según el rol y los permisos; cada usuario ve solo sus centros de costo.
- **Dashboard del Home:** lo que requiere atención (por aprobar, por validar y contratos por vencer), el personal
  del centro de costo y los cumpleaños del mes.
- **Colaboradores:** ficha completa con adjuntos, bloqueo y desbloqueo con motivo.
- **Solicitudes de contratos, anexos y finiquitos:** formulario, aprobación por jefatura, validación por RRHH,
  rechazo con motivo y observación, anulación, historial de decisiones y aviso de error de sincronización con
  Rex+ con reintento.
- **Mantenedores:** mandantes, tipos de proyecto, especialidades, motivos de rechazo y de no recontratación.
- **Administración:** proyectos, roles con permisos por submódulo, usuarios y configuración del sistema.
- **Interfaz:** tema claro y oscuro, diseño responsivo y listas con búsqueda, filtros, orden y paginación.

## Tecnologías

- Vue 3.5 (`<script setup>`) y TypeScript
- Vite 8
- Vuetify 3.13 (componentes y tema)
- Pinia, Vue Router y TanStack Query (estado, rutas y datos del servidor)
- Axios (cliente HTTP)
- Vitest (pruebas unitarias y de integración) y Playwright (pruebas de extremo a extremo y demostración)
- ESLint con `eslint-plugin-sonarjs`, husky y lint-staged (calidad de código)

## Requisitos previos

- Node.js 20.19 o superior (o 22.12 o superior)
- El backend corriendo (ver [promaty-backend](https://github.com/KarlaRamirez00/promaty-backend))

## Configuración

Copia `.env.example` a `.env` y completa los valores. La variable obligatoria es la URL del backend (gateway):

```
VITE_API_URL=http://localhost:8083
```

Opcionales, solo para desarrollo:

| Variable | Para qué sirve |
|---|---|
| `VITE_DEV_LOGIN_EMAIL` y `VITE_DEV_LOGIN_PASSWORD` | Muestran en el login un atajo que completa las credenciales. Solo con `npm run dev` y si ambas están definidas; nunca en producción |
| `PLAYWRIGHT_BASE_URL`, `PLAYWRIGHT_USER` y `PLAYWRIGHT_PASSWORD` | Dirección y cuenta con las que inician sesión las pruebas de Playwright |

El backend siembra el usuario de pruebas `test@promaty.cl`.

## Instalación y ejecución local

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run build` | Revisa los tipos y genera el build de producción |
| `npm run preview` | Previsualiza el build |
| `npm run lint` | Analiza el código con ESLint y las reglas de SonarJS |
| `npm run test:unit` | Ejecuta las pruebas unitarias y de integración (Vitest) |
| `npm run test:coverage` | Lo mismo, con informe de cobertura en `coverage/` |
| `npm test` | Pruebas de extremo a extremo con Playwright (requiere el sistema corriendo) |

## Pruebas y calidad

- Las pruebas viven en `unit/` (Vitest, entorno happy-dom) y montan la aplicación completa contra un backend
  falso por URL. La cobertura se mide sobre todo `src/` y se mantiene sobre el 90 %.
- `tests/` contiene las pruebas de Playwright y los scripts de demostración (`npm run demo:*`), que recorren
  los flujos en el navegador para la presentación.
- Un hook de pre-commit (husky y lint-staged) ejecuta ESLint sobre los archivos `.ts` y `.vue` en cambio, y
  el comando `npm run sonar` envía el análisis a SonarCloud.

## Docker

El `Dockerfile` compila la app (Node) y la sirve con nginx. El `docker-compose.yml` de este repo incluye el
compose del backend (`../promaty-backend`, carpeta hermana) y levanta todo el sistema con un comando:

```bash
# 1. Configura el .env del backend (ver su README), con CORS_ALLOWED_ORIGINS=http://localhost:5173
# 2. Desde este repo:
docker compose up --build
```

Frontend en http://localhost:5173 y gateway en http://localhost:8083.

| Variable | Dónde se usa | Por defecto |
|---|---|---|
| `VITE_API_URL` | Build del frontend. Se incrusta en el bundle: es la URL del gateway **vista desde el navegador** | `http://localhost:8083` |
| `FRONTEND_PORT` | Puerto publicado del frontend | `5173` |

Las variables del backend (`DB_*`, `JWT_SECRET`, puertos, `CORS_ALLOWED_ORIGINS`) se leen de `../promaty-backend/.env`.
Si cambias `VITE_API_URL`, reconstruye la imagen (`docker compose build frontend`). Solo el frontend:

```bash
docker build -t promaty-frontend --build-arg VITE_API_URL=http://localhost:8083 .
docker run -p 5173:80 promaty-frontend
```

## Integrante

| Nombre | Rol |
|---|---|
| Karla Ramírez Hidalgo | Desarrollo full stack, análisis y gestión del proyecto (trabajo individual) |

## Metodología de trabajo

Kanban: backlog priorizado con jerarquía Épica → Historia de Usuario → Tarea, tablero con estados
(Por Hacer / En desarrollo / Terminado). El avance se lleva en el repositorio `promaty-tracking` y se replica
en Jira, que es el seguimiento formal del proyecto.
