// Mock data store for AllClean Masters

export type Crew = {
  id: string
  name: string
  members: string[]
  color: string
  avatar?: string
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
  images: string[]
}

export type Appointment = {
  id: string
  clientId: string
  crewId: string
  date: string // YYYY-MM-DD
  startHour: number // 0-23
  startMinute: number // 0 or 30
  durationMinutes: number
  status: "scheduled" | "in-progress" | "completed" | "cancelled"
  tasks: { label: string; done: boolean }[]
}

export const crews: Crew[] = [
  {
    id: "crew-1",
    name: "Alpha Team",
    members: ["Maria Garcia", "James Wilson"],
    color: "hsl(224, 58%, 33%)",
  },
  {
    id: "crew-2",
    name: "Beta Team",
    members: ["Sarah Johnson", "Mike Brown"],
    color: "hsl(160, 84%, 39%)",
  },
  {
    id: "crew-3",
    name: "Gamma Team",
    members: ["Lisa Chen", "Tom Davis"],
    color: "hsl(197, 60%, 45%)",
  },
]

export const clients: Client[] = [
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
  },
]

const today = new Date()
const todayStr = today.toISOString().split("T")[0]
const tomorrow = new Date(today)
tomorrow.setDate(tomorrow.getDate() + 1)
const tomorrowStr = tomorrow.toISOString().split("T")[0]
const dayAfter = new Date(today)
dayAfter.setDate(dayAfter.getDate() + 2)
const dayAfterStr = dayAfter.toISOString().split("T")[0]

export const defaultTasks = [
  { label: "Vacuum all rooms", done: false },
  { label: "Mop floors", done: false },
  { label: "Clean bathrooms", done: false },
  { label: "Dust surfaces", done: false },
  { label: "Kitchen deep clean", done: false },
  { label: "Empty trash cans", done: false },
]

export const appointments: Appointment[] = [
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
  },
]

export function getClient(id: string) {
  return clients.find((c) => c.id === id)
}

export function getCrew(id: string) {
  return crews.find((c) => c.id === id)
}

export function getAppointmentsForDate(date: string) {
  return appointments.filter((a) => a.date === date)
}

export function getAppointmentsForCrew(crewId: string) {
  return appointments.filter((a) => a.crewId === crewId)
}

export function getUpcomingAppointments() {
  return appointments
    .filter((a) => a.status === "scheduled" || a.status === "in-progress")
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute)
    })
}
