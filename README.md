# FleetGuard Pro

**Plataforma Profesional de Telemetría y Monitoreo de Flota Pesada**

Una plataforma full-stack lista para producción para el monitoreo y gestión de flotas de camiones de minería y logística — con telemetría en tiempo real, alertas automatizadas, gestión de mantenimientos y paneles interactivos.

![FleetGuard Pro](https://img.shields.io/badge/FleetGuard-Pro-00bfff?style=for-the-badge&logo=data:image/svg+xml;base64,...)
![NestJS](https://img.shields.io/badge/NestJS-10+-E0234E?style=for-the-badge&logo=nestjs)
![Next.js](https://img.shields.io/badge/Next.js-15+-000000?style=for-the-badge&logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=for-the-badge&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)

---

## Características

- **Telemetría en Tiempo Real** — Datos en vivo mediante WebSockets: RPM, temperatura, velocidad, nivel de combustible, presión de aceite y códigos de falla activos.
- **Alertas Automatizadas** — Generación de alertas basadas en umbrales de sensores con niveles de severidad (BAJA -> CRÍTICA).
- **Gestión de Vehículos** — ABM (CRUD) completo con filtros de estado, sitio, paginación del lado del servidor y borrado lógico (soft delete).
- **Módulo de Mantenimiento** — Programación, asignación de técnicos y seguimiento de mantenimientos preventivos, correctivos y predictivos con costes.
- **Reportes y Exportación** — Exportación automatizada a hojas de cálculo Excel (.xlsx) para Alertas e Historial de Mantenimientos.
- **Simulador de Datos** — Genera telemetría y eventos mecánicos aleatorios de manera automática cada 5 segundos para simular operación real.
- **Autenticación JWT** — Acceso seguro basado en roles (Administrador, Supervisor, Técnico) y renovación automática mediante Refresh Tokens.
- **Interfaz Oscura Industrial** — Diseño premium con glassmorphism, efectos de brillo de sensores y animaciones fluidas con Framer Motion.
- **Documentación Swagger** — API completamente documentada de forma automática y disponible en `/api/docs`.

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        NGINX (Puerto 80)                    │
│              Proxy Reverso + Soporte para WebSockets        │
└────────────────┬────────────────────┬───────────────────────┘
                 │                    │
     ┌────────────▼────────┐  ┌────────▼───────────────────────┐
     │   Next.js 15        │  │      NestJS Backend             │
     │   Frontend          │  │   REST API + WebSockets         │
     │   Puerto 3000       │  │        Puerto 3001                │
     └─────────────────────┘  └─────────────┬──────────────────┘
                                            │
                               ┌────────────▼──────────────────┐
                               │      PostgreSQL 16             │
                               │    Prisma ORM + Migraciones     │
                               └───────────────────────────────┘
```

---

## Variables de Entorno (Requerido para Compilar)

> [!IMPORTANT]
> **El archivo `.env` NO está incluido en el repositorio por razones de seguridad.**
> Si intentas compilar o levantar el proyecto sin crear el archivo `.env` en la raíz (y/o en la carpeta `backend`), la compilación fallará debido a la falta de variables de entorno críticas (especialmente en producción).
> 
> Para solucionarlo rápidamente, ejecuta el siguiente comando en la raíz del proyecto antes de compilar:
> ```bash
> cp .env.example .env
> ```

Por motivos de seguridad, los archivos activos `.env` están ignorados en Git y no se suben al repositorio público. **Para que el proyecto compile y se ejecute correctamente**, debes crear un archivo llamado `.env` en la raíz del proyecto (o copiar `.env.example`) y definir los siguientes parámetros obligatorios:

| Variable | Descripción | Valor de Ejemplo / Defecto |
|---|---|---|
| `POSTGRES_USER` | Usuario de la base de datos PostgreSQL | `fleetguard` |
| `POSTGRES_PASSWORD` | Contraseña del usuario de PostgreSQL | `fleetguard123` |
| `POSTGRES_DB` | Nombre de la base de datos de la plataforma | `fleetguard_db` |
| `DATABASE_URL` | Cadena de conexión para Prisma ORM | `postgresql://fleetguard:fleetguard123@localhost:5432/fleetguard_db` |
| `JWT_SECRET` | Clave secreta para firmar los Tokens de Acceso | `fleetguard-super-secret-jwt-key-change-in-production` |
| `JWT_REFRESH_SECRET` | Clave secreta para firmar los Refresh Tokens | `fleetguard-refresh-secret-key-change-in-production` |
| `JWT_EXPIRES_IN` | Tiempo de expiración del Token de Acceso | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Tiempo de expiración del Refresh Token | `7d` |
| `PORT` | Puerto de escucha del servidor NestJS | `3001` |
| `NODE_ENV` | Entorno de ejecución de Node | `development` |
| `NEXT_PUBLIC_API_URL` | Endpoint de la API consumido por Next.js | `http://localhost:3001/api` |
| `NEXT_PUBLIC_WS_URL` | Dirección del WebSocket consumido por Next.js | `http://localhost:3001` |

---

## Inicio Rápido (Docker)

### Requisitos Previos
- Docker 24+
- Docker Compose 2.20+

### 1. Clonar y configurar variables de entorno
```bash
git clone https://github.com/tuusuario/fleetguard-pro.git
cd fleetguard-pro
cp .env.example .env
```

### 2. Levantar la plataforma con Docker Compose
```bash
docker-compose up --build
```

> Nota sobre el primer arranque:
> El contenedor de base de datos se inicializará, Nginx enrutará el puerto 80, Prisma ejecutará las migraciones e inyectará los camiones, técnicos y órdenes de mantenimiento de demostración (`db seed`) y el simulador de telemetría comenzará a inyectar lecturas cada 5 segundos de forma automática.

### 3. Direcciones del Servicio
| Servicio | URL de Acceso |
|---|---|
| Panel del Frontend (Dashboard) | http://localhost |
| REST API (Backend) | http://localhost/api |
| Documentación Swagger | http://localhost/api/docs |
| Base de Datos PostgreSQL | localhost:5432 |

---

## Credenciales de Demostración

| Rol | Correo Electrónico | Contraseña |
|---|---|---|
| Administrador | admin@fleetguard.com | Admin@123 |
| Supervisor | supervisor@fleetguard.com | Supervisor@123 |
| Técnico | tecnico@fleetguard.com | Tech@123 |

---

## Desarrollo Local (Sin Docker)

### Backend (NestJS)
```bash
cd backend
npm install
cp .env.example .env    # Configurar DATABASE_URL local
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

---

## Estructura del Proyecto

```
fleetguard-pro/
├── frontend/                    # Aplicación Next.js 15
│   └── src/
│       ├── app/                 # Enrutamiento App Router
│       │   ├── login/           # Pantalla de acceso
│       │   ├── dashboard/       # Dashboard interactivo
│       │   ├── vehicles/        # Control de vehículos (CRUD)
│       │   ├── telemetry/       # Centro de telemetría y gráficos
│       │   ├── alerts/          # Centro de alertas
│       │   ├── maintenance/     # Gestión de mantenimientos (CRUD)
│       │   ├── reports/         # Hojas de reportes Excel
│       │   └── settings/        # Consola del simulador
│       ├── components/          # Elementos de interfaz reutilizables
│       ├── services/            # Peticiones Axios y endpoints
│       ├── hooks/               # React hooks personalizados (WebSockets)
│       ├── store/               # Zustand global state (Auth, Telemetry)
│       └── types/               # Tipados TypeScript
│
├── backend/                     # API de NestJS
│   └── src/
│       ├── auth/                # JWT auth, estrategias y RBAC
│       ├── users/               # Control de usuarios y técnicos
│       ├── vehicles/            # Gestión de camiones mineros
│       ├── telemetry/           # Ingestión de datos de sensores
│       ├── alerts/              # Motor de alertas automáticas
│       ├── maintenance/         # Registro de órdenes de taller
│       ├── reports/             # Exportación Excel estilizada
│       ├── websocket/           # Gateway de Socket.IO
│       └── simulator/           # Cron job de telemetría automática (5s)
│
├── nginx/
│   └── nginx.conf               # Proxy reverso y pasarela de WebSockets
│
├── docker-compose.yml           # Entorno de desarrollo
├── docker-compose.prod.yml      # Entorno de producción
├── .env.example                 # Plantilla de variables de entorno
└── README.md
```

---

## Endpoints de la API (REST)

### Autenticación
| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/auth/login | Iniciar sesión y obtener tokens |
| POST | /api/auth/logout | Cerrar sesión e invalidar tokens |
| POST | /api/auth/refresh | Renovar Token de Acceso expirado |
| GET | /api/auth/me | Obtener datos del perfil actual |

### Vehículos
| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/vehicles | Lista paginada y filtrada de vehículos |
| POST | /api/vehicles | Registrar una nueva unidad vehicular |
| GET | /api/vehicles/:id | Obtener ficha de vehículo por ID |
| PATCH | /api/vehicles/:id | Actualizar datos de vehículo por ID |
| DELETE | /api/vehicles/:id | Borrado lógico de vehículo por ID |
| GET | /api/vehicles/stats | Estadísticas generales de la flota |

### Telemetría
| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/telemetry | Ingesta manual de paquete de telemetría |
| GET | /api/telemetry/vehicle/:id | Historial cronológico del camión |
| GET | /api/telemetry/vehicle/:id/latest | Última lectura de sensores recibida |
| GET | /api/telemetry/stats/dashboard | Métricas medias del dashboard |

### Alertas
| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/alerts | Lista paginada y filtrada de alertas |
| GET | /api/alerts/stats | Conteo y severidades de alertas activas |
| GET | /api/alerts/by-day | Histórico de alertas de los últimos 7 días |
| PATCH | /api/alerts/:id/resolve | Resolver alerta (quitar bandera de error) |
| PATCH | /api/alerts/:id/acknowledge | Reconocer alerta (en revisión) |

### Mantenimientos
| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/maintenance | Lista de mantenimientos paginados |
| POST | /api/maintenance | Registrar/programar orden de taller |
| PATCH | /api/maintenance/:id | Editar/actualizar datos del mantenimiento |
| PATCH | /api/maintenance/:id/complete | Completar mantenimiento con notas |

### Reportes
| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/reports/export/alerts | Descargar Excel (.xlsx) de alertas activas |
| GET | /api/reports/export/maintenance | Descargar Excel (.xlsx) de mantenimientos |
| GET | /api/reports/fleet-summary | Resumen ejecutivo de flota |

---

## Eventos de WebSockets (En Vivo)

Conexión directa mediante Socket.IO a: `ws://localhost:3001/fleet`

| Evento | Dirección | Descripción |
|---|---|---|
| `subscribe-vehicle` | Cliente -> Servidor | Suscribirse a telemetría de un camión |
| `unsubscribe-vehicle` | Cliente -> Servidor | Cancelar suscripción a telemetría |
| `telemetry` | Servidor -> Cliente | Paquete de telemetría del camión suscrito |
| `telemetry-global` | Servidor -> Cliente | Transmisión global de telemetría de la flota |
| `alert` | Servidor -> Cliente | Alerta mecánica en vivo del motor de reglas |

---

## Simulador de Telemetría

El simulador genera telemetría e incidencias de forma automática cada 5 segundos para todos los camiones activos. 

**Parámetros dinámicos simulados:**
- RPM (rango 600–3200, con eventos aleatorios de sobrerevolución).
- Temperatura del motor (rango 60–110°C, con calentamientos).
- Velocidad (rango 0–100 km/h).
- Nivel de combustible (disminución paulatina).
- Presión de aceite (rango 1–8 bar, con caídas críticas de presión).
- Códigos de falla aleatorios (P0217, P0524, etc.) inyectados en cabina.

Se puede encender, apagar o modificar la simulación desde la sección **Configuración** de la plataforma, o mediante el endpoint `POST /api/simulator/toggle`.

---

## Despliegue en Producción

```bash
# Compilar e iniciar contenedores optimizados
docker-compose -f docker-compose.prod.yml up --build -d

# Ejecutar migraciones en la base de datos de producción
docker-compose exec backend npx prisma migrate deploy

# Inspeccionar logs del backend en vivo
docker-compose logs -f backend
```

---

## Licencia

Este proyecto cuenta con la Licencia MIT — Siéntete libre de utilizarlo, modificarlo y distribuirlo de forma gratuita.

---

<div align="center">
  <strong>Desarrollado para operaciones de minería y logística pesada</strong><br>
  <sub>FleetGuard Pro — Inteligencia operativa en tiempo real</sub>
</div>
