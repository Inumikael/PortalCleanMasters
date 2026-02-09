# User Management System - AllClean Masters

## Overview
El sistema de gestión de usuarios ha sido completamente implementado con control de acceso basado en roles.

## Características Implementadas

###  Funcionalidades Completadas

1. **Modelo de Datos Actualizado**
   - Campo `role` con 5 tipos: `super_admin`, `admin`, `manager`, `crew`, `user`
   - Campo `status`: `active`, `inactive`, `suspended`
   - Campo `lastLogin`: Registra el último acceso (actualizado automáticamente)

2. **API Endpoints de Gestión de Usuarios**
   - `GET /api/users` - Listar todos los usuarios (admin+)
   - `GET /api/users/:id` - Obtener usuario específico (admin+)
   - `POST /api/users` - Crear usuario (admin+)
   - `PUT /api/users/:id` - Actualizar rol/status (admin+)
   - `DELETE /api/users/:id` - Desactivar usuario (admin+)

3. **Control de Acceso Basado en Roles**
   - Middleware `authorize()` en Express para validar roles
   - Solo `admin` y `super_admin` pueden acceder a gestión de usuarios
   - Las cuentas inactivas/suspendidas no pueden iniciar sesión

4. **Interfaz Web de Gestión de Usuarios**
   - Página `/app/users` con tabla de usuarios
   - Crear usuario con formulario modal
   - Editar rol y estado de usuario
   - Desactivar usuarios

5. **Autenticación y Seguridad**
   - Verificación de estado de cuenta en login
   - Historial de último acceso (`lastLogin`)
   - Cambio de contraseña con validación de contraseña actual
   - Tokens JWT con tiempo de expiración (7 días)

## Test Credentials

Use las siguientes credenciales para probar diferentes roles:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@allcleanmasters.com | superadmin123 |
| Admin | admin@allcleanmasters.com | admin123 |
| Manager | manager@allcleanmasters.com | manager123 |
| Crew | crew@allcleanmasters.com | crew123 |
| User | user@allcleanmasters.com | user123 |

## How to Use

### 1. Accessing User Management (Admin Only)
```
1. Login with admin@allcleanmasters.com / admin123
2. Navigate to /users page
3. You'll see a list of all system users
```

### 2. Creating a New User
```
1. Click "Add User" button
2. Fill in:
   - Email (required, unique)
   - Name (required)
   - Password (required for new users)
   - Role (super_admin, admin, manager, crew, user)
3. Click "Create User"
```

### 3. Editing User Role/Status
```
1. Click edit icon (✎) on a user row
2. Change name, role, or any other field
3. Click "Update User"
```

### 4. Deactivating Users
```
1. Click delete icon (🗑) on a user row
2. Confirm deletion
3. User is marked as "inactive" (soft delete)
```

### 5. Changing Your Password
```
1. Go to Settings page
2. Scroll to "Change Password" section
3. Enter current password (required)
4. Enter new password (min 6 chars, different from current)
5. Click "Change Password"
```

## Role-Based Access

### super_admin
- Database administrator only
- Can manage all system settings
- Full user management access
- NOT intended for terminal/Electron app use

### admin
- Full business administrator
- Can manage all features
- Full user management access
- Can access terminals/Electron app

### manager
- Crew and appointment management
- Can view/manage crews
- Can manage appointments and scheduling
- Cannot access user management

### crew
- Team member access
- Can view/update own appointments
- Can view assigned tasks
- Limited to their own data

### user
- Default/guest access
- Limited feature access
- View-only permissions

## Database Schema

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String   // bcrypt hashed
  role      String   @default("user") // super_admin, admin, manager, crew, user
  status    String   @default("active") // active, inactive, suspended
  lastLogin DateTime? // Updated on successful login
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## API Response Examples

### Get Users List
```
GET /api/users
Authorization: Bearer {token}

Response:
[
  {
    id: "clu...",
    email: "admin@allcleanmasters.com",
    name: "Admin AllClean",
    role: "admin",
    status: "active",
    lastLogin: "2024-01-15T10:30:00Z",
    createdAt: "2024-01-10T08:00:00Z"
  }
]
```

### Create User
```
POST /api/users
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "email": "newuser@allcleanmasters.com",
  "name": "New User",
  "password": "securePassword123",
  "role": "manager"
}

Response: (Same as user object above)
```

### Update User
```
PUT /api/users/:id
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "name": "Updated Name",
  "role": "crew",
  "status": "inactive"
}

Response: (Updated user object)
```

### Delete User (Deactivate)
```
DELETE /api/users/:id
Authorization: Bearer {token}

Response:
{
  "message": "Usuario desactivado"
}
```

## Security Considerations

1. **Token Management**
   - Tokens are stored in localStorage
   - Automatically sent in Authorization header
   - 7-day expiration (configurable)
   - Auto-redirect to /login on 401 response

2. **Password Security**
   - All passwords hashed with bcrypt (10 rounds)
   - Current password required for changes
   - Minimum 6 characters
   - No plaintext storage

3. **Access Control**
   - Role-based endpoint protection
   - User status validation on login
   - Inactive/suspended users cannot access system

4. **Audit Trail**
   - lastLogin timestamp for security monitoring
   - Database history through Prisma
   - User creation/update tracked with createdAt/updatedAt

## Integration Points

### Frontend (Next.js React)
- `/app/users/page.tsx` - User management interface
- `/lib/app-context.tsx` - API client with user methods
- `useAppState()` hook - Access user management functions

### Backend (Express.js)
- `server.ts` - REST API endpoints
- `Prisma ORM` - Database operations
- `JWT tokens` - Authentication

### Database (PostgreSQL)
- User table with role/status fields
- Automatic timestamps (createdAt, updatedAt)
- lastLogin updated on successful authentication

## Troubleshooting

### Users Can't Login
1. Check if account status is "active"
2. Verify password is correct
3. Ensure role is assigned
4. Check token expiration

### Missing Create User Button
1. Verify you're logged in as admin/super_admin
2. Check user role has "admin" or "super_admin" role
3. Browser console for API errors

### Role Not Changing
1. Ensure you have admin privileges
2. Verify user exists in database
3. Check PUT endpoint response for errors

### "Acceso Denegado" on User Page
1. Your role doesn't have access
2. Only admin/super_admin can manage users
3. Try logging in with admin account

## Future Enhancements

- [ ] Two-factor authentication (2FA)
- [ ] API key authentication for integrations
- [ ] Role-based permission matrix
- [ ] User activity logging/audit trail
- [ ] Password expiration policies
- [ ] Bulk user import/export
- [ ] User groups/teams
- [ ] Department/facility-based access

---

**Last Updated:** January 2025
**Version:** 1.0.0
