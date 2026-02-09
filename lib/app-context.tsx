"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import axios, { AxiosInstance } from "axios"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// ---- Types ----

export type CrewMember = {
  id: string
  name: string
  role: string
  phone: string
  avatar?: string // base64 data URL
  documents: string[] // base64 data URLs
}

export type Crew = {
  id: string
  name: string
  members: CrewMember[]
  color: string
}

export type Client = {
  id: string
  name: string
  phone: string
  email: string
  address: string
  city: string
  state: "KS" | "MO"
  zip: string
  sqft: number
  bedrooms: number
  bathrooms: number
  careInstructions: string
  images: string[] // base64 data URLs
}

export type AppointmentTask = { id?: string; label: string; done: boolean }

/** Normaliza date a YYYY-MM-DD (el API puede devolver ISO "2026-02-08T00:00:00.000Z") */
function toDateOnly(date: string | Date): string {
  if (typeof date === "string") return date.split("T")[0]
  return date.toISOString().split("T")[0]
}

export type Appointment = {
  id: string
  clientId: string
  crewId: string
  date: string // YYYY-MM-DD
  startHour: number
  startMinute: number
  durationMinutes: number
  status: "scheduled" | "in-progress" | "completed" | "cancelled"
  tasks: AppointmentTask[]
  notes: string
}

export type AppSettings = {
  id?: string
  businessName: string
  phone: string
  email: string
  serviceArea: string
  bufferMinutes: number
  autoOptimize: boolean
  workStartHour: number
  workEndHour: number
  notifyNewBooking: boolean
  notifyCrewStatus: boolean
  notifyConflicts: boolean
}

export type User = {
  id: string
  email: string
  name: string
  role: string
}

// ---- API Client ----

class APIClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({ 
      baseURL: API_URL,
      timeout: 10000
    })

    // Interceptor para agregar token
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem("token")
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    // Interceptor para manejar errores
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("token")
          localStorage.removeItem("user")
          window.location.href = "/login"
        }
        return Promise.reject(error)
      }
    )
  }

  // Auth
  async login(email: string, password: string) {
    const res = await this.client.post("/api/auth/login", { email, password })
    return res.data
  }

  async register(email: string, name: string, password: string) {
    const res = await this.client.post("/api/auth/register", { email, name, password })
    return res.data
  }

  // Clients
  async getClients() {
    const res = await this.client.get("/api/clients")
    return res.data
  }

  async getClient(id: string) {
    const res = await this.client.get(`/api/clients/${id}`)
    return res.data
  }

  async createClient(data: Omit<Client, "id">) {
    const res = await this.client.post("/api/clients", data)
    return res.data
  }

  async updateClient(id: string, data: Partial<Client>) {
    const res = await this.client.put(`/api/clients/${id}`, data)
    return res.data
  }

  async deleteClient(id: string) {
    await this.client.delete(`/api/clients/${id}`)
  }

  // Crews
  async getCrews() {
    const res = await this.client.get("/api/crews")
    return res.data
  }

  /** Crew para citas importadas sin asignar; se crea si no existe */
  async getUnassignedCrew() {
    const res = await this.client.get("/api/crews/unassigned")
    return res.data
  }

  async getCrew(id: string) {
    const res = await this.client.get(`/api/crews/${id}`)
    return res.data
  }

  async createCrew(data: Omit<Crew, "id">) {
    const res = await this.client.post("/api/crews", data)
    return res.data
  }

  async updateCrew(id: string, data: Partial<Crew>) {
    const res = await this.client.put(`/api/crews/${id}`, data)
    return res.data
  }

  async deleteCrew(id: string) {
    await this.client.delete(`/api/crews/${id}`)
  }

  // Crew Members
  async addCrewMember(crewId: string, data: Omit<CrewMember, "id">) {
    const res = await this.client.post(`/api/crews/${crewId}/members`, data)
    return res.data
  }

  async updateCrewMember(id: string, data: Partial<CrewMember>) {
    const res = await this.client.put(`/api/crew-members/${id}`, data)
    return res.data
  }

  async deleteCrewMember(id: string) {
    await this.client.delete(`/api/crew-members/${id}`)
  }

  // Appointments
  async getAppointments(filters?: { date?: string; crewId?: string; clientId?: string }) {
    const res = await this.client.get("/api/appointments", { params: filters })
    return res.data
  }

  async getAppointment(id: string) {
    const res = await this.client.get(`/api/appointments/${id}`)
    return res.data
  }

  async createAppointment(data: Omit<Appointment, "id">) {
    const res = await this.client.post("/api/appointments", data)
    return res.data
  }

  async updateAppointment(id: string, data: Partial<Appointment>) {
    const res = await this.client.put(`/api/appointments/${id}`, data)
    return res.data
  }

  async deleteAppointment(id: string) {
    await this.client.delete(`/api/appointments/${id}`)
  }

  // Settings
  async getSettings() {
    const res = await this.client.get("/api/settings")
    return res.data
  }

  async updateSettings(data: Partial<AppSettings>) {
    const res = await this.client.put("/api/settings", data)
    return res.data
  }

  // Users
  async getUsers() {
    const res = await this.client.get("/api/users")
    return res.data
  }

  async getUser(id: string) {
    const res = await this.client.get(`/api/users/${id}`)
    return res.data
  }

  async createUser(data: { email: string; name: string; password: string; role: string }) {
    const res = await this.client.post("/api/users", data)
    return res.data
  }

  async updateUser(id: string, data: Partial<{ name: string; role: string; status: string }>) {
    const res = await this.client.put(`/api/users/${id}`, data)
    return res.data
  }

  async deleteUser(id: string) {
    await this.client.delete(`/api/users/${id}`)
  }

  // Password
  async changePassword(currentPassword: string, newPassword: string) {
    const res = await this.client.post("/api/auth/change-password", { currentPassword, newPassword })
    return res.data
  }
}

const apiClient = new APIClient()

// ---- Context ----

type AppState = {
  // Auth
  user: User | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void

  // Data
  crews: Crew[]
  clients: Client[]
  appointments: Appointment[]
  settings: AppSettings | null

  // Actions
  fetchCrews: () => Promise<void>
  fetchClients: () => Promise<void>
  fetchAppointments: (filters?: any) => Promise<void>
  fetchSettings: () => Promise<void>

  addCrew: (crew: Omit<Crew, "id">) => Promise<void>
  updateCrew: (id: string, data: Partial<Crew>) => Promise<void>
  deleteCrew: (id: string) => Promise<void>
  addCrewMember: (crewId: string, data: Omit<CrewMember, "id">) => Promise<void>
  updateCrewMember: (id: string, data: Partial<CrewMember>) => Promise<void>
  deleteCrewMember: (id: string) => Promise<void>

  addClient: (client: Omit<Client, "id">) => Promise<Client | undefined>
  updateClient: (id: string, data: Partial<Client>) => Promise<void>
  deleteClient: (id: string) => Promise<void>
  addClientImage: (clientId: string, imageUrl: string) => Promise<void>
  removeClientImage: (clientId: string, imageIndex: number) => Promise<void>

  addAppointment: (apt: Omit<Appointment, "id">) => Promise<void>
  updateAppointment: (id: string, data: Partial<Appointment>) => Promise<void>
  deleteAppointment: (id: string) => Promise<void>

  updateSettings: (data: Partial<AppSettings>) => Promise<void>

  // Users
  createUser: (data: { email: string; name: string; password: string; role: string }) => Promise<void>
  updateUser: (id: string, data: Partial<{ name: string; role: string; status: string }>) => Promise<void>
  deleteUser: (id: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>

  // Calendar Import
  importICS: (icsContent: string) => { imported: number; errors: string[] }

  // Helpers
  getClient: (id: string) => Client | undefined
  getCrew: (id: string) => Crew | undefined
  getUnassignedCrew: () => Promise<Crew>
  getAppointment: (id: string) => Appointment | undefined
  getAppointmentsForDate: (date: string) => Appointment[]
  getAppointmentsForCrew: (crewId: string) => Appointment[]
  getUpcomingAppointments: () => Appointment[]
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [crews, setCrews] = useState<Crew[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [settings, setSettings] = useState<AppSettings | null>(null)

  // Load token on mount
  useEffect(() => {
    const token = localStorage.getItem("token")
    const savedUser = localStorage.getItem("user")
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
        // Load initial data
        fetchCrews()
        fetchClients()
        fetchAppointments()
        fetchSettings()
      } catch (err) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
      }
    }
  }, [])

  const handleError = useCallback((err: any) => {
    const data = err?.response?.data
    const message =
      (typeof data?.error === 'string' ? data.error : null) ||
      data?.detail ||
      err?.message ||
      'Error desconocido'
    setError(message)
    console.error(message)
  }, [])

  const fetchCrews = useCallback(async () => {
    try {
      const data = await apiClient.getCrews()
      setCrews(data)
    } catch (err) {
      handleError(err)
    }
  }, [handleError])

  const fetchClients = useCallback(async () => {
    try {
      const data = await apiClient.getClients()
      setClients(data)
    } catch (err) {
      handleError(err)
    }
  }, [handleError])

  const fetchAppointments = useCallback(async (filters?: any) => {
    try {
      const data = await apiClient.getAppointments(filters)
      const normalized = (Array.isArray(data) ? data : []).map((a: Appointment & { date?: string | Date }) => ({
        ...a,
        date: toDateOnly(a.date ?? new Date()),
      }))
      setAppointments(normalized)
    } catch (err) {
      handleError(err)
    }
  }, [handleError])

  const fetchSettings = useCallback(async () => {
    try {
      const data = await apiClient.getSettings()
      setSettings(data)
    } catch (err) {
      handleError(err)
    }
  }, [handleError])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const { user: userData, token } = await apiClient.login(email, password)
      
      // Guardar token y usuario PRIMERO
      localStorage.setItem("token", token)
      localStorage.setItem("user", JSON.stringify(userData))
      setUser(userData)

      // Pequeño delay para asegurar que el token está guardado
      await new Promise(resolve => setTimeout(resolve, 100))

      // Load data after login
      await Promise.all([
        fetchCrews(),
        fetchClients(),
        fetchAppointments(),
        fetchSettings()
      ])
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [fetchCrews, fetchClients, fetchAppointments, fetchSettings, handleError])

  const logout = useCallback(() => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    setCrews([])
    setClients([])
    setAppointments([])
    setSettings(null)
  }, [])

  const addCrew = useCallback(
    async (crew: Omit<Crew, "id">) => {
      try {
        await apiClient.createCrew(crew)
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const updateCrew = useCallback(
    async (id: string, data: Partial<Crew>) => {
      try {
        await apiClient.updateCrew(id, data)
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const deleteCrew = useCallback(
    async (id: string) => {
      try {
        await apiClient.deleteCrew(id)
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const addCrewMember = useCallback(
    async (crewId: string, data: Omit<CrewMember, "id">) => {
      try {
        await apiClient.addCrewMember(crewId, { ...data, documents: data.documents ?? [] })
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const updateCrewMember = useCallback(
    async (id: string, data: Partial<CrewMember>) => {
      try {
        await apiClient.updateCrewMember(id, data)
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const deleteCrewMember = useCallback(
    async (id: string) => {
      try {
        await apiClient.deleteCrewMember(id)
        await fetchCrews()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchCrews, handleError]
  )

  const addClient = useCallback(
    async (client: Omit<Client, "id">) => {
      try {
        const created = await apiClient.createClient(client)
        await fetchClients()
        return created as Client
      } catch (err) {
        handleError(err)
        return undefined
      }
    },
    [fetchClients, handleError]
  )

  const updateClient = useCallback(
    async (id: string, data: Partial<Client>) => {
      try {
        await apiClient.updateClient(id, data)
        await fetchClients()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchClients, handleError]
  )

  const deleteClient = useCallback(
    async (id: string) => {
      try {
        await apiClient.deleteClient(id)
        await fetchClients()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchClients, handleError]
  )

  const addClientImage = useCallback(
    async (clientId: string, imageUrl: string) => {
      const client = clients.find((c) => c.id === clientId)
      if (!client) return
      try {
        await apiClient.updateClient(clientId, { images: [...(client.images || []), imageUrl] })
        await fetchClients()
      } catch (err) {
        handleError(err)
      }
    },
    [clients, fetchClients, handleError]
  )

  const removeClientImage = useCallback(
    async (clientId: string, imageIndex: number) => {
      const client = clients.find((c) => c.id === clientId)
      if (!client || !client.images || imageIndex < 0 || imageIndex >= client.images.length) return
      const newImages = client.images.filter((_, i) => i !== imageIndex)
      try {
        await apiClient.updateClient(clientId, { images: newImages })
        await fetchClients()
      } catch (err) {
        handleError(err)
      }
    },
    [clients, fetchClients, handleError]
  )

  const addAppointment = useCallback(
    async (apt: Omit<Appointment, "id">) => {
      try {
        await apiClient.createAppointment(apt)
        await fetchAppointments()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchAppointments, handleError]
  )

  const updateAppointment = useCallback(
    async (id: string, data: Partial<Appointment>) => {
      try {
        await apiClient.updateAppointment(id, data)
        await fetchAppointments()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchAppointments, handleError]
  )

  const deleteAppointment = useCallback(
    async (id: string) => {
      try {
        await apiClient.deleteAppointment(id)
        await fetchAppointments()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchAppointments, handleError]
  )

  const updateSettingsAction = useCallback(
    async (data: Partial<AppSettings>) => {
      try {
        await apiClient.updateSettings(data)
        await fetchSettings()
      } catch (err) {
        handleError(err)
      }
    },
    [fetchSettings, handleError]
  )

  const createUser = useCallback(
    async (data: { email: string; name: string; password: string; role: string }) => {
      try {
        await apiClient.createUser(data)
      } catch (err) {
        handleError(err)
      }
    },
    [handleError]
  )

  const updateUser = useCallback(
    async (id: string, data: Partial<{ name: string; role: string; status: string }>) => {
      try {
        await apiClient.updateUser(id, data)
      } catch (err) {
        handleError(err)
      }
    },
    [handleError]
  )

  const deleteUser = useCallback(
    async (id: string) => {
      try {
        await apiClient.deleteUser(id)
      } catch (err) {
        handleError(err)
      }
    },
    [handleError]
  )

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      try {
        await apiClient.changePassword(currentPassword, newPassword)
      } catch (err) {
        handleError(err)
        throw err
      }
    },
    [handleError]
  )

  // Helpers
  const getClient = useCallback((id: string) => clients.find((c) => c.id === id), [clients])
  const getCrew = useCallback((id: string) => crews.find((c) => c.id === id), [crews])

  const getUnassignedCrew = useCallback(async () => {
    const crew = await apiClient.getUnassignedCrew()
    await fetchCrews()
    return crew as Crew
  }, [fetchCrews])

  const getAppointment = useCallback((id: string) => appointments.find((a) => a.id === id), [appointments])

  const getAppointmentsForDate = useCallback(
    (date: string) => appointments.filter((a) => a.date === date),
    [appointments]
  )

  const getAppointmentsForCrew = useCallback(
    (crewId: string) => appointments.filter((a) => a.crewId === crewId),
    [appointments]
  )

  const getUpcomingAppointments = useCallback(
    () =>
      appointments
        .filter((a) => a.status === "scheduled" || a.status === "in-progress")
        .sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date)
          return a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute)
        }),
    [appointments]
  )

  // Parse ICS/vCalendar format
  const importICS = useCallback(
    (icsContent: string) => {
      const imported: string[] = []
      const errors: string[] = []

      try {
        // Check if it's PST format (binary file)
        if (icsContent.startsWith("\x50\x4B") || icsContent.startsWith("PK")) {
          errors.push(
            "❌ PST Format Detected",
            "The file is in Outlook binary format (.PST).",
            "",
            "✅ Solution: Convert your calendar to .ICS format:",
            "1. Open Outlook",
            "2. Right-click your calendar",
            "3. Select 'Export Calendar'",
            "4. Choose 'ICS Format'",
            "5. Upload the .ICS file here"
          )
          return { imported: 0, errors }
        }

        // Parse ICS format
        const events = icsContent.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) || []

        if (events.length === 0) {
          errors.push("No calendar events found in the file.")
          return { imported: 0, errors }
        }

        const defaultCrewId = crews[0]?.id
        if (!defaultCrewId) {
          errors.push("No crews available. Please create a crew first.")
          return { imported: 0, errors }
        }

        // Parse each event
        for (const event of events) {
          try {
            // Extract DTSTART
            const dtStartMatch = event.match(/DTSTART[^:]*:([^\r\n]+)/)
            if (!dtStartMatch) {
              errors.push("Event missing start date")
              continue
            }

            const dtStartStr = dtStartMatch[1]
            let date: string
            let startHour = 9
            let startMinute = 0

            if (dtStartStr.includes("T")) {
              // Format: 20240101T090000Z or 20240101T090000
              const dateMatch = dtStartStr.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/)
              if (dateMatch) {
                const [, year, month, day, hour, minute] = dateMatch
                date = `${year}-${month}-${day}`
                startHour = parseInt(hour, 10)
                startMinute = parseInt(minute, 10)
              } else {
                errors.push("Invalid date format")
                continue
              }
            } else {
              // Format: 20240101
              const match = dtStartStr.match(/(\d{4})(\d{2})(\d{2})/)
              if (match) {
                const [, year, month, day] = match
                date = `${year}-${month}-${day}`
              } else {
                errors.push("Invalid date format")
                continue
              }
            }

            // Extract duration or DTEND
            let durationMinutes = 60
            const dtEndMatch = event.match(/DTEND[^:]*:([^\r\n]+)/)
            if (dtEndMatch) {
              const dtEndStr = dtEndMatch[1]
              const endMatch = dtEndStr.match(/T(\d{2})(\d{2})/)
              if (endMatch && dtStartStr.includes("T")) {
                const startMatch = dtStartStr.match(/T(\d{2})(\d{2})/)
                if (startMatch) {
                  const endHour = parseInt(endMatch[1], 10)
                  const endMinute = parseInt(endMatch[2], 10)
                  const sHour = parseInt(startMatch[1], 10)
                  const sMinute = parseInt(startMatch[2], 10)
                  durationMinutes = (endHour - sHour) * 60 + (endMinute - sMinute)
                  if (durationMinutes <= 0) durationMinutes = 60
                }
              }
            }

            // Extract SUMMARY (title)
            const summaryMatch = event.match(/SUMMARY:([^\r\n]+)/)
            const summary = summaryMatch ? summaryMatch[1] : "Imported Event"

            // Extract LOCATION
            const locationMatch = event.match(/LOCATION:([^\r\n]+)/)
            const location = locationMatch ? locationMatch[1] : ""

            // Find matching client
            let clientId = clients[0]?.id || ""
            const matchedClient = clients.find(
              (c) =>
                summary.toLowerCase().includes(c.name.toLowerCase()) ||
                (location && location.toLowerCase().includes(c.address?.toLowerCase() || ""))
            )
            if (matchedClient) clientId = matchedClient.id

            // Create appointment
            const aptId = `apt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const appointmentData: Appointment = {
              id: aptId,
              clientId,
              crewId: defaultCrewId,
              date,
              startHour,
              startMinute,
              durationMinutes,
              status: "scheduled",
              tasks: defaultTasks.map((t) => ({ ...t })),
              notes: `Imported: ${summary}${location ? ` (${location})` : ""}`,
            }

            // Add to appointments
            setAppointments((prev) => [...prev, appointmentData])
            imported.push(summary)
          } catch (eventError: any) {
            errors.push(`Failed to import event: ${eventError?.message || "unknown error"}`)
          }
        }

        if (imported.length === 0 && errors.length === 0) {
          errors.push("No valid events could be imported.")
        }

        return { imported: imported.length, errors }
      } catch (error: any) {
        errors.push(`Error parsing file: ${error?.message || "unknown error"}`)
        return { imported: 0, errors }
      }
    },
    [crews, clients, setAppointments]
  )

  const value: AppState = {
    user,
    isLoading,
    error,
    login,
    logout,
    crews,
    clients,
    appointments,
    settings,
    fetchCrews,
    fetchClients,
    fetchAppointments,
    fetchSettings,
    addCrew,
    updateCrew,
    deleteCrew,
    addCrewMember,
    updateCrewMember,
    deleteCrewMember,
    addClient,
    updateClient,
    deleteClient,
    addClientImage,
    removeClientImage,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    updateSettings: updateSettingsAction,
    createUser,
    updateUser,
    deleteUser,
    changePassword,
    importICS,
    getClient,
    getCrew,
    getUnassignedCrew,
    getAppointment,
    getAppointmentsForDate,
    getAppointmentsForCrew,
    getUpcomingAppointments,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppState() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppState debe ser usado dentro de AppProvider")
  }
  return context
}

// Default tasks for new appointments
export const defaultTasks: AppointmentTask[] = [
  { label: "Vacuum all rooms", done: false },
  { label: "Mop floors", done: false },
  { label: "Clean bathrooms", done: false },
  { label: "Dust surfaces", done: false },
  { label: "Kitchen deep clean", done: false },
  { label: "Empty trash cans", done: false },
]
