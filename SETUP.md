# AllClean Masters - Instalación y Configuración

## 🚀 Instalación Rápida

Este es un sistema completo de gestión para empresas de limpieza, con **Electron** (UI nativa) + **Express.js** (Backend) + **PostgreSQL** (BD).

### Requisitos Previos

- **Node.js 18+** ([descargar](https://nodejs.org))
- **PostgreSQL 14+** ([descargar](https://www.postgresql.org/download/))
- **pnpm** (o npm): `npm install -g pnpm`

---

## 📋 Paso 1: Configurar PostgreSQL

### Windows:

1. **Instalar PostgreSQL** desde postgresql.org
2. **Crear base de datos**:
   ```bash
   psql -U postgres
   CREATE DATABASE allclean_masters;
   \q
   ```
3. **Actualizar `.env.local`** con tus credenciales:
   ```env
   DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:5432/allclean_masters?schema=public"
   ```

### macOS / Linux:

```bash
# Instalar (Homebrew)
brew install postgresql@14

# Iniciar servicio
brew services start postgresql@14

# Crear BD
createdb -U postgres allclean_masters

# Actualizar .env.local
```

---

## 🔧 Paso 2: Instalar Dependencias

```bash
cd WebApp
pnpm install
```

(o `npm install` si usas npm)

---

## 🗄️ Paso 3: Configurar Base de Datos con Prisma

```bash
# Crear tablas en PostgreSQL
pnpm run db:push

# (Opcional) Abrir Prisma Studio para ver datos
pnpm run db:studio
```

---

## 📱 Paso 4: Correr en Modo Desarrollo

```bash
# Terminal en WebApp/
pnpm run dev
```

Esto automáticamente:
- ✅ Inicia **servidor backend** en `http://localhost:5000`
- ✅ Inicia **frontend Next.js** en `http://localhost:3000`
- ✅ Abre **Electron** con la app nativa

---

## 🏗️ Paso 5: Crear Base de Datos Administrativa

Primero, **registra un usuario admin**:

### Opción A: API (cURL)

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@allcleancorp.com",
    "name": "Admin AllClean",
    "password": "TuPassword123"
  }'
```

### Opción B: UI (cuando esté lista)

- Abre la app → Click "Register"
- Email: `admin@allcleancorp.com`
- Password: `TuPassword123` (cambia después)

---

## 📦 Compilar para Producción

```bash
# Construir app Electron instalable
pnpm run electron:build

# Esto crea en ./dist/
```

---

## 🔌 API Endpoints Disponibles

### Auth
- `POST /api/auth/login` - Login con email/password
- `POST /api/auth/register` - Registrar nuevo usuario

### Clientes (Clients)
- `GET /api/clients` - Listar todos
- `GET /api/clients/:id` - Obtener uno
- `POST /api/clients` - Crear
- `PUT /api/clients/:id` - Actualizar
- `DELETE /api/clients/:id` - Eliminar

### Equipos (Crews)
- `GET /api/crews` - Listar
- `POST /api/crews` - Crear
- `PUT /api/crews/:id` - Actualizar
- `DELETE /api/crews/:id` - Eliminar

### Citas (Appointments)
- `GET /api/appointments` - Listar (soporta filtros: `?date=2026-02-07&crewId=xyz`)
- `POST /api/appointments` - Crear
- `PUT /api/appointments/:id` - Actualizar
- `DELETE /api/appointments/:id` - Eliminar

### Configuración
- `GET /api/settings` - Obtener configuración
- `PUT /api/settings` - Actualizar

---

## 🐛 Troubleshooting

### "Connection refused" en PostgreSQL
- `Verifica que PostgreSQL esté corriendo: psql -U postgres -c "SELECT 1"`
- Revisa `DATABASE_URL` en `.env.local`

### Puerto 3000 o 5000 ya en uso
```bash
# Cambiar en .env.local e package.json scripts
```

### Electron no abre
- Revisa que `next dev` esté funcionando (puerto 3000)
- Logs en terminal de dev

---

##Próximas Funcionalidades

- [ ] Panel de login con UI
- [ ] Importar citas desde Outlook (.ics)
- [ ] Reportes con gráficos
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] Sincronización entre terminales
- [ ] Backup automático

---

**¿Problemas?** Abre un issue en el repositorio o revisa la documentación.

¡Bienvenido a AllClean Masters! 🧹✨
