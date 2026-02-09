# 🧹 AllClean Masters - Sistema de Gestión de Limpieza

**Aplicación de escritorio nativa** para empresas de limpieza. Gestiona clientes, equipos, citas y reportes con facilidad.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)

---

## ✨ Características

- ✅ **Interfaz nativa** con Electron (Windows, macOS, Linux)
- ✅ **Autenticación** segura con JWT + bcrypt
- ✅ **Base de datos** PostgreSQL en servidor local
- ✅ **Multi-usuario** - múltiples terminales se sincronizan
- ✅ **Gestión de Clientes** - información detallada, direcciones, instrucciones de cuidado
- ✅ **Gestión de Equipos** - organiza crews y miembros
- ✅ **Calendario** - programa citas con drag & drop
- ✅ **Auto-optimización** - reorganiza horarios automáticamente
- ✅ **Reportes** - estadísticas y análisis

---

## 🏗️ Arquitectura

```
┌─────────────────────┐
│   Electron (UI)     │    ← App nativa de escritorio
└──────────┬──────────┘
           │ HTTP
           ↓
┌─────────────────────┐
│  Express Backend    │    ← API REST
└──────────┬──────────┘
           │ TCP
           ↓
┌─────────────────────┐
│   PostgreSQL        │    ← Base de datos
└─────────────────────┘
```

### Stack Tecnológico

**Frontend:**
- Next.js 16 + React 19
- Electron 27
- TypeScript
- Tailwind CSS
- Radix UI components

**Backend:**
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Auth

---

## 🚀 Quick Start

### 1. Requisitos

- Node.js 18+
- PostgreSQL 14+
- pnpm (recomendado)

### 2. Instalar

```bash
cd WebApp
pnpm install
```

### 3. Configurar BD

```bash
# Crear archivo .env.local (vea SETUP.md para detalles)
DATABASE_URL="postgresql://postgres:password@localhost:5432/allclean_masters?schema=public"

# Crear tablas
pnpm run db:push

# Cargar datos de ejemplo
pnpm run db:seed
```

### 4. Ejecutar

```bash
# Inicia todo automáticamente (backend + frontend + Electron)
pnpm run dev
```

La app abrirá en una ventana nativa con credenciales:
- **Email:** admin@allcleanmasters.com
- **Password:** admin123

---

## 📁 Estructura del Proyecto

```
WebApp/
├── app/                 # Next.js páginas
│   ├── api/            # Rutas (NO USAR - usar server.ts)
│   ├── calendar/       # Página de calendario
│   ├── clients/        # Gestión de clientes
│   ├── crews/          # Gestión de equipos
│   ├── reports/        # Reportes
│   └── settings/       # Configuración
├── components/          # Componentes React
├── lib/                # Lógica compartida
│   ├── app-context.tsx # Estado global + API client
│   └── utils.ts        # Utilidades
├── prisma/             # Definición de BD
│   ├── schema.prisma   # Modelo de datos
│   └── seed.ts         # Datos de ejemplo
├── public/             # Assets estáticos
│   └── electron.js     # Punto de entrada Electron
├── server.ts           # Express backend
├── next.config.mjs     # Config Next.js
└── package.json        # Dependencias

```

---

## 🔧 Scripts NPM

| Comando | Descripción |
|---------|-----------|
| `pnpm run dev` | Inicia todo en desarrollo |
| `pnpm run web:dev` | Solo frontend (puerto 3000) |
| `pnpm run server:dev` | Solo backend (puerto 5000) |
| `pnpm run electron:dev` | Solo Electron |
| `pnpm run db:push` | Sincroniza BD con schema |
| `pnpm run db:studio` | Abre Prisma Studio |
| `pnpm run db:seed` | Carga datos de ejemplo |
| `pnpm run build` | Build para producción |
| `pnpm run electron:build` | Compilar .exe/dmg/appImage |

---

## 🔐 Autenticación

### Registro

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe", 
    "password": "secure-password"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure-password"
  }'
```

Respuesta incluye JWT token - úsalo en header `Authorization: Bearer <token>`

---

## 📊 Endpoints API

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Login

### Clientes
- `GET /api/clients` - Listar
- `GET /api/clients/:id` - Ver uno
- `POST /api/clients` - Crear
- `PUT /api/clients/:id` - Actualizar
- `DELETE /api/clients/:id` - Eliminar

### Equipos
- `GET /api/crews` - Listar
- `POST /api/crews` - Crear
- `PUT /api/crews/:id` - Actualizar
- `DELETE /api/crews/:id` - Eliminar

### Miembros de Equipo
- `POST /api/crews/:crewId/members` - Agregar
- `PUT /api/crew-members/:id` - Actualizar
- `DELETE /api/crew-members/:id` - Eliminar

### Citas
- `GET /api/appointments` - Listar (soporta filtros)
- `GET /api/appointments/:id` - Ver una
- `POST /api/appointments` - Crear
- `PUT /api/appointments/:id` - Actualizar
- `DELETE /api/appointments/:id` - Eliminar

### Configuración
- `GET /api/settings` - Obtener
- `PUT /api/settings` - Actualizar

---

## 🌍 Variables de Entorno

Crea `.env.local` en `/WebApp`:

```env
# Database
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/allclean_masters?schema=public"

# Server
SERVER_PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_very_secure_secret_key_change_in_production

# URLs (para desarrollo)
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 💡 Ejemplos de Uso

### Crear Cliente
```javascript
const newClient = {
  name: "Main Office",
  phone: "(816) 555-1234",
  email: "contact@mainoffice.com",
  address: "123 Main St",
  city: "Kansas City",
  state: "MO",
  zip: "64105",
  sqft: 5000,
  bedrooms: 0,
  bathrooms: 3,
  careInstructions: "No wet mopping on marble floors"
};

const client = await useAppState().addClient(newClient);
```

### Crear Cita
```javascript
const newAppt = {
  clientId: "client-123",
  crewId: "crew-1",
  date: "2026-02-15",
  startHour: 10,
  startMinute: 0,
  durationMinutes: 120,
  status: "scheduled",
  tasks: [
    { label: "Vacuum", done: false },
    { label: "Mop", done: false }
  ],
  notes: "Regular cleaning"
};

await useAppState().addAppointment(newAppt);
```

---

## 🐛 Troubleshooting

### PostgreSQL connection refused
```bash
# Verificar que PostgreSQL esté corriendo
psql -U postgres -c "SELECT 1"

# Revisar DATABASE_URL en .env.local
```

### Puerto ocupado
```bash
# Cambiar en package.json o .env.local
# Luego actualizar URLs
```

### Electron no abre
```bash
# Asegurar que http://localhost:3000 esté respondiendo
curl http://localhost:3000
```

### Errores de tipos TypeScript
```bash
pnpm install
# O reconstruir
rm -rf node_modules && pnpm install
```

---

## 📚 Documentación Adicional

- [SETUP.md](./SETUP.md) - Guía de instalación detallada
- [Prisma Docs](https://www.prisma.io/docs/)
- [Express Docs](https://expressjs.com/)
- [Electron Docs](https://www.electronjs.org/docs)

---

## 🗺️ Roadmap

- [ ] Importar citas desde Outlook (.ics)
- [ ] Exportar a PDF / Excel
- [ ] Notificaciones en tiempo real con WebSockets
- [ ] Dashboard analítico avanzado
- [ ] Integración SMS/Email
- [ ] App móvil companion
- [ ] Backup automático a cloud
- [ ] Modo offline con sincronización

---

## 📄 Licencia

MIT

---

## 👨‍💼 Soporte

¿Problemas o sugerencias? 

1. Abre un issue
2. Revisa [SETUP.md](./SETUP.md)
3. Consulta logs en terminal

---

**Hecho con ❤️ para AllClean Masters** 🧹✨
