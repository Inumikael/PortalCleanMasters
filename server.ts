import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const app = express()
const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key'
const PORT = process.env.SERVER_PORT || 5000

// Middleware
app.use(cors({
  origin: [process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'],
  credentials: true
}))
app.use(express.json())

// Types
interface JwtPayload {
  id: string
  email: string
  role: string
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

// ============ MIDDLEWARE ============

const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' })
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' })
    }
    req.user = decoded as JwtPayload
    next()
  })
}

// Authorization middleware for role-based access
const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuario no autenticado' })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acceso denegado' })
    }

    next()
  }
}

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body

    if (!email || !name || !password) {
      return res.status(400).json({ error: 'Email, nombre y contraseña requeridos' })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ error: 'Email ya registrado' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { email, name, password: hashedPassword },
    })

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name }, token })
  } catch (error) {
    res.status(500).json({ error: 'Error en registro' })
  }
})

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña requeridos' })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(401).json({ error: `Cuenta ${user.status}` })
    }

    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Update lastLogin
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    })

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token })
  } catch (error) {
    res.status(500).json({ error: 'Error en login' })
  }
})

app.post('/api/auth/change-password', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json({ error: 'Usuario no autenticado' })
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Contraseña actual y nueva requeridas' })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    const passwordMatch = await bcrypt.compare(currentPassword, user.password)
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta' })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    })

    res.json({ message: 'Contraseña actualizada exitosamente' })
  } catch (error) {
    res.status(500).json({ error: 'Error al cambiar contraseña' })
  }
})

// ============ USER MANAGEMENT ROUTES ============

app.get('/api/users', authenticateToken, authorize('admin', 'super_admin'), async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        lastLogin: true,
        createdAt: true,
      },
    })
    res.json(users)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuarios' })
  }
})

app.get('/api/users/:id', authenticateToken, authorize('admin', 'super_admin'), async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        lastLogin: true,
        createdAt: true,
      },
    })
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuario' })
  }
})

app.post('/api/users', authenticateToken, authorize('admin', 'super_admin'), async (req: Request, res: Response) => {
  try {
    const { email, name, password, role } = req.body

    if (!email || !name || !password) {
      return res.status(400).json({ error: 'Email, nombre y contraseña requeridos' })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ error: 'Email ya registrado' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: role || 'user',
        status: 'active',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        lastLogin: true,
        createdAt: true,
      },
    })

    res.status(201).json(user)
  } catch (error) {
    res.status(500).json({ error: 'Error al crear usuario' })
  }
})

app.put('/api/users/:id', authenticateToken, authorize('admin', 'super_admin'), async (req: Request, res: Response) => {
  try {
    const { name, role, status } = req.body

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        ...(role && { role }),
        ...(status && { status }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        lastLogin: true,
        createdAt: true,
      },
    })

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar usuario' })
  }
})

app.delete('/api/users/:id', authenticateToken, authorize('admin', 'super_admin'), async (req: Request, res: Response) => {
  try {
    // Don't actually delete, just deactivate
    await prisma.user.update({
      where: { id: req.params.id },
      data: { status: 'inactive' },
    })
    res.json({ message: 'Usuario desactivado' })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar usuario' })
  }
})

// ============ CLIENTS ROUTES ============

app.get('/api/clients', authenticateToken, async (req: Request, res: Response) => {
  try {
    const clients = await prisma.client.findMany()
    res.json(clients)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener clientes' })
  }
})

app.get('/api/clients/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const client = await prisma.client.findUnique({ where: { id: req.params.id } })
    if (!client) return res.status(404).json({ error: 'Cliente no encontrado' })
    res.json(client)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener cliente' })
  }
})

app.post('/api/clients', authenticateToken, async (req: Request, res: Response) => {
  try {
    const client = await prisma.client.create({ data: req.body })
    res.status(201).json(client)
  } catch (error) {
    res.status(500).json({ error: 'Error al crear cliente' })
  }
})

app.put('/api/clients/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const client = await prisma.client.update({
      where: { id: req.params.id },
      data: req.body,
    })
    res.json(client)
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar cliente' })
  }
})

app.delete('/api/clients/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    await prisma.client.delete({ where: { id: req.params.id } })
    res.json({ message: 'Cliente eliminado' })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar cliente' })
  }
})

// ============ CREWS ROUTES ============

app.get('/api/crews', authenticateToken, async (req: Request, res: Response) => {
  try {
    const crews = await prisma.crew.findMany({ include: { members: true } })
    res.json(crews)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener equipos' })
  }
})

// Obtener o crear el crew "Sin asignar" para citas importadas sin crew
app.get('/api/crews/unassigned', authenticateToken, async (req: Request, res: Response) => {
  try {
    const name = 'Sin asignar'
    let crew = await prisma.crew.findFirst({ where: { name }, include: { members: true } })
    if (!crew) {
      crew = await prisma.crew.create({
        data: { name, color: 'hsl(0,0%,55%)', members: { create: [] } },
        include: { members: true },
      })
    }
    res.json(crew)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener crew sin asignar' })
  }
})

app.get('/api/crews/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const crew = await prisma.crew.findUnique({
      where: { id: req.params.id },
      include: { members: true },
    })
    if (!crew) return res.status(404).json({ error: 'Equipo no encontrado' })
    res.json(crew)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener equipo' })
  }
})

app.post('/api/crews', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { name, color, members } = req.body
    const crew = await prisma.crew.create({
      data: {
        name,
        color,
        members: { create: members || [] },
      },
      include: { members: true },
    })
    res.status(201).json(crew)
  } catch (error) {
    res.status(500).json({ error: 'Error al crear equipo' })
  }
})

app.put('/api/crews/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const crew = await prisma.crew.update({
      where: { id: req.params.id },
      data: req.body,
      include: { members: true },
    })
    res.json(crew)
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar equipo' })
  }
})

app.delete('/api/crews/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    await prisma.crew.delete({ where: { id: req.params.id } })
    res.json({ message: 'Equipo eliminado' })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar equipo' })
  }
})

// ============ CREW MEMBERS ROUTES ============

app.post('/api/crews/:crewId/members', authenticateToken, async (req: Request, res: Response) => {
  try {
    const member = await prisma.crewMember.create({
      data: { crewId: req.params.crewId, ...req.body },
    })
    res.status(201).json(member)
  } catch (error) {
    res.status(500).json({ error: 'Error al crear miembro' })
  }
})

app.put('/api/crew-members/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const member = await prisma.crewMember.update({
      where: { id: req.params.id },
      data: req.body,
    })
    res.json(member)
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar miembro' })
  }
})

app.delete('/api/crew-members/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    await prisma.crewMember.delete({ where: { id: req.params.id } })
    res.json({ message: 'Miembro eliminado' })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar miembro' })
  }
})

// ============ APPOINTMENTS ROUTES ============

app.get('/api/appointments', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { date, crewId, clientId } = req.query
    const where: any = {}
    if (date) where.date = date
    if (crewId) where.crewId = crewId
    if (clientId) where.clientId = clientId

    const appointments = await prisma.appointment.findMany({
      where,
      include: { tasks: true },
      orderBy: { date: 'asc' },
    })
    res.json(appointments)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener citas' })
  }
})

app.get('/api/appointments/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: { tasks: true },
    })
    if (!appointment) return res.status(404).json({ error: 'Cita no encontrada' })
    res.json(appointment)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener cita' })
  }
})

app.post('/api/appointments', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { clientId, crewId, date, startHour, startMinute, durationMinutes, status, notes, tasks } = req.body
    if (!clientId || !crewId || date == null) {
      return res.status(400).json({ error: 'Faltan clientId, crewId o date' })
    }
    const dateObj = typeof date === 'string' ? new Date(date) : date
    if (isNaN(dateObj.getTime())) {
      return res.status(400).json({ error: 'Fecha inválida' })
    }
    const startH = Math.floor(Number(startHour)) || 0
    const startM = Math.floor(Number(startMinute)) || 0
    const dur = Math.floor(Number(durationMinutes)) || 60
    const appointment = await prisma.appointment.create({
      data: {
        clientId: String(clientId),
        crewId: String(crewId),
        date: dateObj,
        startHour: startH,
        startMinute: startM,
        durationMinutes: dur,
        status: (status && ['scheduled', 'in-progress', 'completed', 'cancelled'].includes(status)) ? status : 'scheduled',
        notes: notes != null ? String(notes) : '',
        tasks: {
          create: Array.isArray(tasks) ? tasks.map((t: { label?: string; done?: boolean }) => ({
            label: String(t?.label ?? ''),
            done: Boolean(t?.done),
          })) : [],
        },
      },
      include: { tasks: true },
    })
    res.status(201).json(appointment)
  } catch (error: any) {
    const message = error?.message ?? String(error)
    console.error('Error al crear cita:', message)
    const detail = message || (error?.meta?.target ? JSON.stringify(error.meta) : '')
    res.status(500).json({
      error: detail ? `Error al crear cita: ${detail}` : 'Error al crear cita',
    })
  }
})

app.put('/api/appointments/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { tasks, date, ...rest } = req.body
    const data: any = { ...rest }
    if (date != null) {
      const dateObj = typeof date === 'string' ? new Date(date) : date
      if (!isNaN(dateObj.getTime())) data.date = dateObj
    }
    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data,
      include: { tasks: true },
    })
    res.json(appointment)
  } catch (error: any) {
    console.error('Error al actualizar cita:', error?.message ?? error)
    res.status(500).json({ error: 'Error al actualizar cita' })
  }
})

app.delete('/api/appointments/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    await prisma.appointment.delete({ where: { id: req.params.id } })
    res.json({ message: 'Cita eliminada' })
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar cita' })
  }
})

// ============ SETTINGS ROUTES ============

app.get('/api/settings', authenticateToken, async (req: Request, res: Response) => {
  try {
    let settings = await prisma.businessSettings.findUnique({ where: { id: 'settings' } })
    if (!settings) {
      settings = await prisma.businessSettings.create({ data: { id: 'settings' } })
    }
    res.json(settings)
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener configuración' })
  }
})

app.put('/api/settings', authenticateToken, async (req: Request, res: Response) => {
  try {
    const settings = await prisma.businessSettings.update({
      where: { id: 'settings' },
      data: req.body,
    })
    res.json(settings)
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar configuración' })
  }
})

// ============ HEALTH CHECK ============

app.get('/health', (_req: Request, _res: Response) => {
  _res.json({ status: 'OK', message: 'Servidor funcionando correctamente' })
})

// ============ START SERVER ============

const startServer = async () => {
  try {
    app.listen(PORT, () => {
      console.log(`✅ Servidor ejecutando en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error)
    process.exit(1)
  }
}

startServer()

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  console.log('Servidor detenido')
  process.exit(0)
})
