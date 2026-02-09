// Server-side in-memory data store (singleton)
// This acts as the application server - data persists while the server is running.
// Multiple terminal/client users connect to this same data store via API routes.

export type CrewMember = {
  id: string
  name: string
  role: string
  phone: string
  avatarUrl: string | null
  documentsUrls: string[]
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
  images: string[] // base64 data URLs or file paths
  createdAt: string
}

export type AppointmentTask = {
  label: string
  done: boolean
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
  createdAt: string
}

export type BusinessSettings = {
  name: string
  phone: string
  email: string
  serviceArea: string
  bufferMinutes: number
  autoOptimize: boolean
  workStart: string
  workEnd: string
  notifyNewBooking: boolean
  notifyCrewStatus: boolean
  notifyConflicts: boolean
}

// --------------- Seed Data ---------------

const today = new Date()
const todayStr = today.toISOString().split("T")[0]
const tomorrow = new Date(today)
tomorrow.setDate(tomorrow.getDate() + 1)
const tomorrowStr = tomorrow.toISOString().split("T")[0]
const dayAfter = new Date(today)
dayAfter.setDate(dayAfter.getDate() + 2)
const dayAfterStr = dayAfter.toISOString().split("T")[0]

const defaultTasks: AppointmentTask[] = [
  { label: "Vacuum all rooms", done: false },
  { label: "Mop floors", done: false },
  { label: "Clean bathrooms", done: false },
  { label: "Dust surfaces", done: false },
  { label: "Kitchen deep clean", done: false },
  { label: "Empty trash cans", done: false },
]

class DataStore {
  crews: Crew[] = [
    {
      id: "crew-1",
      name: "Alpha Team",
      members: [
        { id: "m-1", name: "Maria Garcia", role: "Team Lead", phone: "(816) 555-1001", avatarUrl: null, documentsUrls: [] },
        { id: "m-2", name: "James Wilson", role: "Cleaner", phone: "(816) 555-1002", avatarUrl: null, documentsUrls: [] },
      ],
      color: "hsl(224, 58%, 33%)",
    },
    {
      id: "crew-2",
      name: "Beta Team",
      members: [
        { id: "m-3", name: "Sarah Johnson", role: "Team Lead", phone: "(913) 555-2001", avatarUrl: null, documentsUrls: [] },
        { id: "m-4", name: "Mike Brown", role: "Cleaner", phone: "(913) 555-2002", avatarUrl: null, documentsUrls: [] },
      ],
      color: "hsl(160, 84%, 39%)",
    },
    {
      id: "crew-3",
      name: "Gamma Team",
      members: [
        { id: "m-5", name: "Lisa Chen", role: "Team Lead", phone: "(816) 555-3001", avatarUrl: null, documentsUrls: [] },
        { id: "m-6", name: "Tom Davis", role: "Cleaner", phone: "(816) 555-3002", avatarUrl: null, documentsUrls: [] },
      ],
      color: "hsl(197, 60%, 45%)",
    },
  ]

  clients: Client[] = [
    {
      id: "client-1",
      name: "Thompson Residence",
      phone: "(816) 555-0142",
      email: "thompson@email.com",
      address: "1234 Oak Street",
      city: "Kansas City",
      state: "MO",
      zip: "64108",
      sqft: 2400,
      bedrooms: 4,
      bathrooms: 3,
      careInstructions: "Use eco-friendly products only. Dog in backyard.",
      images: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "client-2",
      name: "Miller Home",
      phone: "(913) 555-0278",
      email: "miller@email.com",
      address: "5678 Elm Avenue",
      city: "Overland Park",
      state: "KS",
      zip: "66204",
      sqft: 1800,
      bedrooms: 3,
      bathrooms: 2,
      careInstructions: "Alarm code: 4521. Key under mat.",
      images: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "client-3",
      name: "Davis Office",
      phone: "(816) 555-0391",
      email: "davis@email.com",
      address: "910 Main Street, Suite 200",
      city: "Kansas City",
      state: "MO",
      zip: "64105",
      sqft: 3200,
      bedrooms: 0,
      bathrooms: 2,
      careInstructions: "Commercial space. Clean after 6 PM only.",
      images: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "client-4",
      name: "Park Residence",
      phone: "(913) 555-0456",
      email: "park@email.com",
      address: "2210 Maple Drive",
      city: "Lenexa",
      state: "KS",
      zip: "66215",
      sqft: 2800,
      bedrooms: 5,
      bathrooms: 3,
      careInstructions: "Hardwood floors only - no wet mopping in living room.",
      images: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "client-5",
      name: "Rivera Condo",
      phone: "(816) 555-0633",
      email: "rivera@email.com",
      address: "401 Grand Blvd, Unit 12B",
      city: "Kansas City",
      state: "MO",
      zip: "64106",
      sqft: 1200,
      bedrooms: 2,
      bathrooms: 1,
      careInstructions: "Condo rules: no vacuuming before 9 AM. Use service elevator.",
      images: [],
      createdAt: new Date().toISOString(),
    },
  ]

  appointments: Appointment[] = [
    {
      id: "apt-1",
      clientId: "client-1",
      crewId: "crew-1",
      date: todayStr,
      startHour: 8,
      startMinute: 0,
      durationMinutes: 120,
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-2",
      clientId: "client-2",
      crewId: "crew-1",
      date: todayStr,
      startHour: 11,
      startMinute: 0,
      durationMinutes: 90,
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-3",
      clientId: "client-3",
      crewId: "crew-2",
      date: todayStr,
      startHour: 9,
      startMinute: 0,
      durationMinutes: 150,
      status: "in-progress",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-4",
      clientId: "client-4",
      crewId: "crew-2",
      date: tomorrowStr,
      startHour: 8,
      startMinute: 30,
      durationMinutes: 120,
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-5",
      clientId: "client-5",
      crewId: "crew-3",
      date: todayStr,
      startHour: 10,
      startMinute: 0,
      durationMinutes: 60,
      status: "completed",
      tasks: defaultTasks.map((t) => ({ ...t, done: true })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-6",
      clientId: "client-1",
      crewId: "crew-3",
      date: tomorrowStr,
      startHour: 13,
      startMinute: 0,
      durationMinutes: 120,
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-7",
      clientId: "client-3",
      crewId: "crew-1",
      date: dayAfterStr,
      startHour: 9,
      startMinute: 0,
      durationMinutes: 180,
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes: "",
      createdAt: new Date().toISOString(),
    },
  ]

  settings: BusinessSettings = {
    name: "AllClean Masters",
    phone: "(816) 555-CLEAN",
    email: "info@allcleanmasters.com",
    serviceArea: "Kansas City Metro (KS & MO)",
    bufferMinutes: 30,
    autoOptimize: true,
    workStart: "06:00",
    workEnd: "20:00",
    notifyNewBooking: true,
    notifyCrewStatus: true,
    notifyConflicts: true,
  }

  private nextId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  }

  // ---- Appointments ----

  getAppointments(filters?: { date?: string; crewId?: string; clientId?: string; status?: string }) {
    let result = [...this.appointments]
    if (filters?.date) result = result.filter((a) => a.date === filters.date)
    if (filters?.crewId) result = result.filter((a) => a.crewId === filters.crewId)
    if (filters?.clientId) result = result.filter((a) => a.clientId === filters.clientId)
    if (filters?.status) result = result.filter((a) => a.status === filters.status)
    return result.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute)
    })
  }

  getAppointment(id: string) {
    return this.appointments.find((a) => a.id === id) || null
  }

  createAppointment(data: Omit<Appointment, "id" | "createdAt">) {
    const apt: Appointment = {
      ...data,
      id: this.nextId("apt"),
      createdAt: new Date().toISOString(),
    }
    this.appointments.push(apt)
    return apt
  }

  updateAppointment(id: string, data: Partial<Omit<Appointment, "id" | "createdAt">>) {
    const idx = this.appointments.findIndex((a) => a.id === id)
    if (idx === -1) return null
    this.appointments[idx] = { ...this.appointments[idx], ...data }
    return this.appointments[idx]
  }

  deleteAppointment(id: string) {
    const idx = this.appointments.findIndex((a) => a.id === id)
    if (idx === -1) return false
    this.appointments.splice(idx, 1)
    return true
  }

  cancelAppointment(id: string) {
    const apt = this.appointments.find((a) => a.id === id)
    if (!apt) return null
    // Cannot cancel in-progress jobs
    if (apt.status === "in-progress") return null
    apt.status = "cancelled"
    return apt
  }

  /**
   * Re-align schedule: close gaps between appointments for each crew/date.
   * CRITICAL: in-progress and completed jobs are NEVER moved.
   * Only "scheduled" jobs get re-aligned.
   */
  realignSchedule(date?: string) {
    const dates = date
      ? [date]
      : [...new Set(this.appointments.map((a) => a.date))]

    for (const d of dates) {
      for (const crew of this.crews) {
        const crewApts = this.appointments
          .filter(
            (a) =>
              a.date === d &&
              a.crewId === crew.id &&
              a.status !== "cancelled"
          )
          .sort(
            (a, b) =>
              a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute)
          )

        if (crewApts.length <= 1) continue

        // Build timeline: track the end of the previous appointment + buffer
        let nextAvailable = crewApts[0].startHour * 60 + crewApts[0].startMinute + crewApts[0].durationMinutes + this.settings.bufferMinutes

        for (let i = 1; i < crewApts.length; i++) {
          const apt = crewApts[i]

          // NEVER move in-progress or completed jobs
          if (apt.status === "in-progress" || apt.status === "completed") {
            // Update nextAvailable based on this fixed job's position
            nextAvailable = apt.startHour * 60 + apt.startMinute + apt.durationMinutes + this.settings.bufferMinutes
            continue
          }

          const currentStart = apt.startHour * 60 + apt.startMinute
          // Only move forward (close gaps), never push back
          if (currentStart > nextAvailable) {
            const idx = this.appointments.findIndex((a) => a.id === apt.id)
            if (idx !== -1) {
              this.appointments[idx] = {
                ...this.appointments[idx],
                startHour: Math.floor(nextAvailable / 60),
                startMinute: nextAvailable % 60,
              }
            }
            nextAvailable = nextAvailable + apt.durationMinutes + this.settings.bufferMinutes
          } else {
            nextAvailable = currentStart + apt.durationMinutes + this.settings.bufferMinutes
          }
        }
      }
    }
    return true
  }

  // ---- Clients ----

  getClients(search?: string) {
    if (!search) return [...this.clients]
    const q = search.toLowerCase()
    return this.clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    )
  }

  getClient(id: string) {
    return this.clients.find((c) => c.id === id) || null
  }

  createClient(data: Omit<Client, "id" | "images" | "createdAt">) {
    const client: Client = {
      ...data,
      id: this.nextId("client"),
      images: [],
      createdAt: new Date().toISOString(),
    }
    this.clients.push(client)
    return client
  }

  updateClient(id: string, data: Partial<Omit<Client, "id" | "createdAt">>) {
    const idx = this.clients.findIndex((c) => c.id === id)
    if (idx === -1) return null
    this.clients[idx] = { ...this.clients[idx], ...data }
    return this.clients[idx]
  }

  deleteClient(id: string) {
    const idx = this.clients.findIndex((c) => c.id === id)
    if (idx === -1) return false
    this.clients.splice(idx, 1)
    return true
  }

  addClientImage(clientId: string, imageUrl: string) {
    const client = this.clients.find((c) => c.id === clientId)
    if (!client) return null
    client.images.push(imageUrl)
    return client
  }

  removeClientImage(clientId: string, imageIndex: number) {
    const client = this.clients.find((c) => c.id === clientId)
    if (!client || imageIndex < 0 || imageIndex >= client.images.length) return null
    client.images.splice(imageIndex, 1)
    return client
  }

  // ---- Crews ----

  getCrews() {
    return [...this.crews]
  }

  getCrew(id: string) {
    return this.crews.find((c) => c.id === id) || null
  }

  createCrew(data: { name: string; color: string; members?: CrewMember[] }) {
    const crew: Crew = {
      id: this.nextId("crew"),
      name: data.name,
      color: data.color,
      members: data.members || [],
    }
    this.crews.push(crew)
    return crew
  }

  updateCrew(id: string, data: Partial<Omit<Crew, "id">>) {
    const idx = this.crews.findIndex((c) => c.id === id)
    if (idx === -1) return null
    this.crews[idx] = { ...this.crews[idx], ...data }
    return this.crews[idx]
  }

  addCrewMember(crewId: string, member: Omit<CrewMember, "id">) {
    const crew = this.crews.find((c) => c.id === crewId)
    if (!crew) return null
    const newMember: CrewMember = { ...member, id: this.nextId("m") }
    crew.members.push(newMember)
    return crew
  }

  removeCrewMember(crewId: string, memberId: string) {
    const crew = this.crews.find((c) => c.id === crewId)
    if (!crew) return null
    crew.members = crew.members.filter((m) => m.id !== memberId)
    return crew
  }

  // ---- Settings ----

  getSettings() {
    return { ...this.settings }
  }

  updateSettings(data: Partial<BusinessSettings>) {
    this.settings = { ...this.settings, ...data }
    return this.settings
  }

  // ---- ICS Import ----

  importICS(icsContent: string, defaultCrewId: string): Appointment[] {
    const imported: Appointment[] = []
    const events = this.parseICS(icsContent)

    for (const event of events) {
      // Try to match client by summary/location
      let clientId = this.clients[0]?.id || ""
      const matchedClient = this.clients.find(
        (c) =>
          event.summary.toLowerCase().includes(c.name.toLowerCase()) ||
          (event.location && event.location.toLowerCase().includes(c.address.toLowerCase()))
      )
      if (matchedClient) clientId = matchedClient.id

      const apt = this.createAppointment({
        clientId,
        crewId: defaultCrewId,
        date: event.date,
        startHour: event.startHour,
        startMinute: event.startMinute,
        durationMinutes: event.durationMinutes,
        status: "scheduled",
        tasks: [
          { label: "Vacuum all rooms", done: false },
          { label: "Mop floors", done: false },
          { label: "Clean bathrooms", done: false },
          { label: "Dust surfaces", done: false },
          { label: "Kitchen deep clean", done: false },
          { label: "Empty trash cans", done: false },
        ],
        notes: `Imported from Outlook: ${event.summary}`,
      })
      imported.push(apt)
    }

    return imported
  }

  private parseICS(content: string): Array<{
    summary: string
    location: string
    date: string
    startHour: number
    startMinute: number
    durationMinutes: number
  }> {
    const events: Array<{
      summary: string
      location: string
      date: string
      startHour: number
      startMinute: number
      durationMinutes: number
    }> = []

    const blocks = content.split("BEGIN:VEVENT")
    for (let i = 1; i < blocks.length; i++) {
      const block = blocks[i].split("END:VEVENT")[0]
      const lines = block.split(/\r?\n/)

      let summary = ""
      let location = ""
      let dtstart = ""
      let dtend = ""

      for (const line of lines) {
        const cleanLine = line.replace(/^\s+/, "")
        if (cleanLine.startsWith("SUMMARY:")) summary = cleanLine.slice(8).trim()
        if (cleanLine.startsWith("LOCATION:")) location = cleanLine.slice(9).trim()
        if (cleanLine.startsWith("DTSTART")) {
          const val = cleanLine.split(":").pop() || ""
          dtstart = val.trim()
        }
        if (cleanLine.startsWith("DTEND")) {
          const val = cleanLine.split(":").pop() || ""
          dtend = val.trim()
        }
      }

      if (!dtstart) continue

      const startDate = this.parseICSDate(dtstart)
      const endDate = dtend ? this.parseICSDate(dtend) : null

      if (!startDate) continue

      const date = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`
      const startHour = startDate.getHours()
      const startMinute = startDate.getMinutes()
      const durationMinutes = endDate
        ? Math.round((endDate.getTime() - startDate.getTime()) / 60000)
        : 60

      events.push({
        summary,
        location,
        date,
        startHour,
        startMinute,
        durationMinutes: Math.max(durationMinutes, 30),
      })
    }

    return events
  }

  private parseICSDate(str: string): Date | null {
    // Format: 20260207T090000Z or 20260207T090000
    const match = str.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/)
    if (!match) {
      // Date only: 20260207
      const dateMatch = str.match(/(\d{4})(\d{2})(\d{2})/)
      if (!dateMatch) return null
      return new Date(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]), 9, 0, 0)
    }
    const isUTC = str.endsWith("Z")
    if (isUTC) {
      return new Date(
        Date.UTC(
          Number(match[1]),
          Number(match[2]) - 1,
          Number(match[3]),
          Number(match[4]),
          Number(match[5]),
          Number(match[6])
        )
      )
    }
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      Number(match[6])
    )
  }
}

// Singleton: one instance shared across all API requests
const globalForStore = globalThis as unknown as { store: DataStore | undefined }
export const store = globalForStore.store ?? new DataStore()
if (process.env.NODE_ENV !== "production") globalForStore.store = store
