# 🚛 FleetGuard Pro

**Professional Heavy Fleet Telemetry & Monitoring Platform**

A production-ready, full-stack platform for monitoring and managing mining/logistics truck fleets — featuring real-time telemetry, automated alerts, maintenance management, and interactive dashboards.

![FleetGuard Pro](https://img.shields.io/badge/FleetGuard-Pro-00bfff?style=for-the-badge&logo=data:image/svg+xml;base64,...)
![NestJS](https://img.shields.io/badge/NestJS-10+-E0234E?style=for-the-badge&logo=nestjs)
![Next.js](https://img.shields.io/badge/Next.js-15+-000000?style=for-the-badge&logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=for-the-badge&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)

---

## ✨ Features

- **Real-time Telemetry** — WebSocket-powered live data: RPM, temperature, speed, fuel, pressure, fault codes
- **Automated Alerts** — Threshold-based alert generation with severity levels (LOW → CRITICAL)
- **Vehicle Management** — Full CRUD with filters, pagination, soft delete, and status tracking
- **Maintenance Module** — Preventive & corrective maintenance scheduling and tracking
- **Reports & Export** — Excel export for alerts and maintenance records
- **Data Simulator** — Auto-generates realistic telemetry data every 5 seconds (no hardware needed)
- **JWT Authentication** — Secure login with refresh tokens and RBAC (Admin/Supervisor/Technician)
- **Dark Industrial UI** — Glassmorphism dashboard with Framer Motion animations
- **Swagger API Docs** — Auto-generated at `/api/docs`

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        NGINX (Port 80)                      │
│              Reverse Proxy + WebSocket Passthrough          │
└────────────────┬────────────────────┬───────────────────────┘
                 │                    │
    ┌────────────▼────────┐  ┌────────▼───────────────────────┐
    │   Next.js 15        │  │      NestJS Backend             │
    │   Frontend          │  │   REST API + WebSockets         │
    │   Port 3000         │  │        Port 3001                │
    └─────────────────────┘  └─────────────┬──────────────────┘
                                           │
                              ┌────────────▼──────────────────┐
                              │      PostgreSQL 16             │
                              │    Prisma ORM + Migrations     │
                              └───────────────────────────────┘
```

---

## 🚀 Quick Start (Docker)

### Prerequisites
- Docker 24+
- Docker Compose 2.20+

### 1. Clone and configure
```bash
git clone https://github.com/yourusername/fleetguard-pro.git
cd fleetguard-pro
cp .env.example .env
```

### 2. Launch with Docker Compose
```bash
docker-compose up --build
```

> The first launch will:
> - Start PostgreSQL, backend, frontend and Nginx
> - Run Prisma migrations automatically
> - Seed the database with demo data and vehicles
> - Start the telemetry simulator (data every 5 seconds)

### 3. Access the platform
| Service | URL |
|---|---|
| 🖥 Frontend Dashboard | http://localhost |
| 🔌 Backend API | http://localhost/api |
| 📚 Swagger Docs | http://localhost/api/docs |
| 🗄 PostgreSQL | localhost:5432 |

---

## 👤 Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@fleetguard.com | Admin@123 |
| Supervisor | supervisor@fleetguard.com | Supervisor@123 |
| Technician | tecnico@fleetguard.com | Tech@123 |

---

## 🛠 Local Development (Without Docker)

### Backend
```bash
cd backend
npm install
cp .env.example .env    # Configure DATABASE_URL
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
# Create .env.local with API URLs
npm run dev
```

---

## 📁 Project Structure

```
fleetguard-pro/
├── frontend/                    # Next.js 15 App
│   └── src/
│       ├── app/                 # App Router pages
│       │   ├── login/           # Auth page
│       │   ├── dashboard/       # Main dashboard
│       │   ├── vehicles/        # Vehicle management
│       │   ├── telemetry/       # Real-time telemetry
│       │   ├── alerts/          # Alert system
│       │   ├── maintenance/     # Maintenance module
│       │   ├── reports/         # Reports & export
│       │   └── settings/        # System settings
│       ├── components/          # Reusable UI components
│       ├── services/            # Axios API services
│       ├── hooks/               # Custom React hooks
│       ├── store/               # Zustand state stores
│       └── types/               # TypeScript definitions
│
├── backend/                     # NestJS API
│   └── src/
│       ├── auth/                # JWT auth + RBAC
│       ├── users/               # User management
│       ├── vehicles/            # Vehicle CRUD
│       ├── telemetry/           # Telemetry ingestion
│       ├── alerts/              # Alert system
│       ├── maintenance/         # Maintenance records
│       ├── reports/             # Excel report generation
│       ├── websocket/           # Socket.IO gateway
│       ├── simulator/           # Data simulator (cron)
│       └── prisma/              # Database service
│
├── nginx/
│   └── nginx.conf               # Reverse proxy config
│
├── docker-compose.yml           # Development
├── docker-compose.prod.yml      # Production
├── .env.example                 # Environment template
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Login with email/password |
| POST | /api/auth/logout | Logout (invalidate token) |
| POST | /api/auth/refresh | Refresh access token |
| GET | /api/auth/me | Get current user |

### Vehicles
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/vehicles | List all vehicles (paginated) |
| POST | /api/vehicles | Create vehicle |
| GET | /api/vehicles/:id | Get vehicle by ID |
| PATCH | /api/vehicles/:id | Update vehicle |
| DELETE | /api/vehicles/:id | Soft delete vehicle |
| GET | /api/vehicles/stats | Fleet statistics |

### Telemetry
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/telemetry | Ingest telemetry data |
| GET | /api/telemetry/vehicle/:id | Historical telemetry |
| GET | /api/telemetry/vehicle/:id/latest | Latest reading |
| GET | /api/telemetry/stats/dashboard | Dashboard stats |

### Alerts
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/alerts | List alerts (paginated + filtered) |
| GET | /api/alerts/stats | Alert statistics |
| GET | /api/alerts/by-day | Alerts per day (last 7 days) |
| PATCH | /api/alerts/:id/resolve | Resolve alert |
| PATCH | /api/alerts/:id/acknowledge | Acknowledge alert |

### Maintenance
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/maintenance | List records (paginated) |
| POST | /api/maintenance | Create record |
| PATCH | /api/maintenance/:id | Update record |
| PATCH | /api/maintenance/:id/complete | Mark as complete |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/export/alerts | Export alerts to Excel |
| GET | /api/reports/export/maintenance | Export maintenance to Excel |
| GET | /api/reports/fleet-summary | Fleet summary data |

---

## 🔌 WebSocket Events

Connect to: `ws://localhost:3001/fleet` (Socket.IO)

| Event | Direction | Description |
|---|---|---|
| `subscribe-vehicle` | Client → Server | Subscribe to vehicle telemetry |
| `unsubscribe-vehicle` | Client → Server | Unsubscribe from vehicle |
| `telemetry` | Server → Client | Real-time telemetry for subscribed vehicle |
| `telemetry-global` | Server → Client | Telemetry broadcast for all vehicles |
| `alert` | Server → Client | New alert notification |

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | (required) |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_REFRESH_SECRET` | Refresh token secret | (required) |
| `JWT_EXPIRES_IN` | Access token expiry | 15m |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | 7d |
| `PORT` | Backend server port | 3001 |
| `NEXT_PUBLIC_API_URL` | Frontend → Backend API URL | http://localhost:3001/api |
| `NEXT_PUBLIC_WS_URL` | Frontend → WebSocket URL | http://localhost:3001 |

---

## 🛡 Tech Stack

### Frontend
- **Next.js 15** — App Router, TypeScript, SSR
- **TailwindCSS** — Utility-first styling
- **shadcn/ui** — Accessible component library
- **Framer Motion** — Smooth animations
- **Recharts** — Interactive charts
- **Zustand** — Lightweight global state
- **Socket.IO Client** — WebSocket real-time updates
- **Axios** — HTTP client with interceptors

### Backend
- **NestJS** — Enterprise Node.js framework
- **TypeScript** — Strict typing throughout
- **Prisma ORM** — Type-safe database access
- **PostgreSQL** — Primary database
- **Socket.IO** — WebSocket server
- **Passport + JWT** — Authentication
- **Swagger** — Auto-generated API docs
- **ExcelJS** — Excel report generation
- **@nestjs/schedule** — Cron job simulator

### Infrastructure
- **Docker** — Containerization
- **Docker Compose** — Multi-service orchestration
- **Nginx** — Reverse proxy + WebSocket passthrough

---

## 📊 Database Schema

```
User ──────────────── Maintenance
  │
Vehicle ─┬──────────── Telemetry
         ├──────────── Alert
         └──────────── Maintenance
```

---

## 🧪 Simulator

The built-in data simulator automatically generates realistic telemetry every 5 seconds for all ACTIVE/ALERT vehicles.

**Simulated parameters:**
- RPM (600–3200 range, with occasional overrev events)
- Engine temperature (60–110°C, with heat events)
- Speed (0–100 km/h)
- Fuel level (decreasing over time)
- Oil pressure (with low-pressure events)
- Random fault codes (P0217, P0524, etc.)

Control via: **Settings page** or `POST /api/simulator/toggle`

---

## 🚀 Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml up --build -d

# Run migrations only
docker-compose exec backend npx prisma migrate deploy

# View logs
docker-compose logs -f backend
```

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

<div align="center">
  <strong>Built with ❤️ for mining & logistics operations</strong><br>
  <sub>FleetGuard Pro — Real-time fleet intelligence</sub>
</div>
