"use client"

import { AuthGuard } from "@/components/auth-guard"
import React, { useState, useCallback, useRef, useEffect } from "react"
import {
  ChevronLeft,
  ChevronRight,
  AlignVerticalDistributeCenter,
  GripVertical,
  Clock,
  MapPin,
  Trash2,
  Plus,
  Upload,
  Play,
  CheckCircle2,
  XCircle,
  FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAppState, defaultTasks } from "@/lib/app-context"
import type { Appointment, Crew } from "@/lib/app-context"

const HOUR_HEIGHT = 64
const START_HOUR = 6
const END_HOUR = 20

function formatTime(hour: number, minute: number) {
  const period = hour >= 12 ? "PM" : "AM"
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${h}:${minute.toString().padStart(2, "0")} ${period}`
}

function getTopOffset(hour: number, minute: number) {
  return (hour - START_HOUR) * HOUR_HEIGHT + (minute / 60) * HOUR_HEIGHT
}

function getBlockHeight(durationMinutes: number) {
  return (durationMinutes / 60) * HOUR_HEIGHT
}

// ---- Add Appointment Dialog ----

function AddAppointmentDialog({ defaultDate }: { defaultDate: string }) {
  const { clients, crews, addAppointment } = useAppState()
  const [open, setOpen] = useState(false)
  const [clientId, setClientId] = useState("")
  const [crewId, setCrewId] = useState("")
  const [date, setDate] = useState(defaultDate)
  const [startTime, setStartTime] = useState("09:00")
  const [duration, setDuration] = useState("90")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    setDate(defaultDate)
  }, [defaultDate])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientId || !crewId) return

    const [h, m] = startTime.split(":").map(Number)
    addAppointment({
      clientId,
      crewId,
      date,
      startHour: h,
      startMinute: m,
      durationMinutes: parseInt(duration, 10),
      status: "scheduled",
      tasks: defaultTasks.map((t) => ({ ...t })),
      notes,
    })
    setOpen(false)
    setClientId("")
    setCrewId("")
    setNotes("")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-primary text-primary-foreground gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Add Appointment</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-card text-foreground">
        <DialogHeader>
          <DialogTitle className="text-foreground">New Appointment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-foreground">Client</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select client..." />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-foreground">Crew</Label>
            <Select value={crewId} onValueChange={setCrewId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select crew..." />
              </SelectTrigger>
              <SelectContent>
                {crews.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-foreground">Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-foreground">Start Time</Label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1" />
            </div>
          </div>
          <div>
            <Label className="text-foreground">Duration (minutes)</Label>
            <Select value={duration} onValueChange={setDuration}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 min</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
                <SelectItem value="150">2.5 hours</SelectItem>
                <SelectItem value="180">3 hours</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-foreground">Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." className="mt-1" rows={2} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="text-foreground bg-transparent">
              Cancel
            </Button>
            <Button type="submit" className="bg-primary text-primary-foreground" disabled={!clientId || !crewId}>
              Create Appointment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ---- CSV helpers ----

/** Parsea una línea CSV respetando comillas (campos con comas entre comillas) */
function parseCSVLine(line: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < line.length) {
    if (line[i] === '"') {
      i += 1
      let field = ""
      while (i < line.length && line[i] !== '"') {
        if (line[i] === "\\") i += 1
        field += line[i]
        i += 1
      }
      if (line[i] === '"') i += 1
      out.push(field.trim())
    } else {
      const comma = line.indexOf(",", i)
      const end = comma === -1 ? line.length : comma
      out.push(line.slice(i, end).trim())
      i = comma === -1 ? line.length : comma + 1
    }
  }
  return out
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return { headers: [], rows: [] }
  const headers = parseCSVLine(lines[0])
  const rows = lines.slice(1).map(parseCSVLine)
  return { headers, rows }
}

function findHeaderIndex(headers: string[], names: string[]): number {
  const normalized = headers.map((h) => h.toLowerCase().trim())
  for (const name of names) {
    const idx = normalized.findIndex((h) => h.includes(name.toLowerCase()) || name.toLowerCase().includes(h))
    if (idx >= 0) return idx
  }
  return -1
}

/** Parsea fecha/hora tipo "12/02/2026 08:00:00 a. m." (DD/MM/YYYY) o "2/12/2026 8:00 AM" */
function parseDateTime(dateStr: string, timeStr: string): { date: string; hour: number; minute: number } | null {
  const datePart = (dateStr || "").trim()
  const timePart = (timeStr || "").trim()
  if (!datePart) return null
  let hour = 9,
    minute = 0
  if (timePart) {
    const match = timePart.match(/(\d{1,2})\s*:\s*(\d{2})/)
    if (match) {
      hour = parseInt(match[1], 10)
      minute = parseInt(match[2], 10)
    }
    if (/p\.?\s*m\.?|tarde/i.test(timePart) && hour < 12) hour += 12
    if (/a\.?\s*m\.?|mañana/i.test(timePart) && hour === 12) hour = 0
  }
  const parts = datePart.split(/[/\-.]/).map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n))
  let d: Date
  if (parts.length >= 3) {
    const y = parts[2] > 100 ? parts[2] : 2000 + parts[2]
    const p1 = parts[0]
    const p2 = parts[1]
    const day = p1 > 12 ? p1 : p2 > 12 ? p2 : p1
    const month = p1 > 12 ? p2 : p2 > 12 ? p1 : p2
    d = new Date(y, month - 1, day)
  } else {
    d = new Date(datePart)
  }
  if (isNaN(d.getTime())) return null
  const date = d.toISOString().split("T")[0]
  return { date, hour, minute }
}

// ---- ICS Import Dialog ----

function ICSImportDialog() {
  const { importICS } = useAppState()
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      // Validate file type
      const validTypes = ['.ics', '.ical', '.vcs', '.pst', '.icsics']
      const fileName = file.name.toLowerCase()
      const hasValidExtension = validTypes.some(ext => fileName.endsWith(ext))
      
      if (!hasValidExtension) {
        setResult({
          imported: 0,
          errors: [`Invalid file type. Please upload .ICS, .ICAL, .VCS, or .PST files. You uploaded: ${file.name}`],
        })
        return
      }

      // Try to read the file with error handling
      let text = ""
      try {
        text = await file.text()
      } catch (readError: any) {
        // Handle permission errors with helpful message
        const errorMsg = readError?.message || "Unknown error"
        const isDOMError = readError?.name === "NotReadableError"
        
        if (isDOMError || errorMsg.includes("NotReadable")) {
          setResult({
            imported: 0,
            errors: [
              `❌ Cannot read file "${file.name}" - Permission Denied`,
              `This happens when the file is locked by another application.`,
              ``,
              `Solution: Close Outlook completely and try again.`,
              `Alternative: Export your Outlook calendar as .ICS format instead of .PST`,
            ],
          })
        } else {
          setResult({
            imported: 0,
            errors: [`Error reading file: ${errorMsg}`],
          })
        }
        return
      }

      // Import the calendar data
      const res = importICS(text)
      setResult(res)
    } catch (error: any) {
      setResult({
        imported: 0,
        errors: [`Unexpected error: ${error?.message || "Unknown error occurred"}`],
      })
    }

    // Reset file input
    if (fileRef.current) {
      fileRef.current.value = ""
    }
  }

  const handlePaste = (text: string) => {
    if (!text.trim()) return
    const res = importICS(text)
    setResult(res)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (!v) setResult(null)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-foreground gap-1.5 bg-transparent">
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Import .ICS</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-card text-foreground">
        <DialogHeader>
          <DialogTitle className="text-foreground">Import from Outlook / Calendar (.ICS)</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Export your Outlook calendar as .ICS file and upload it here. Appointments will be imported and assigned to the first crew by default -- you can drag them to reassign.
          </p>

          <div
            className="rounded-lg border-2 border-dashed border-border p-6 text-center cursor-pointer hover:border-primary/40 hover:bg-muted/50 transition-colors"
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
            role="button"
            tabIndex={0}
          >
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium text-foreground">Click to upload .ICS file</p>
            <p className="text-xs text-muted-foreground mt-1">or drag and drop</p>
            <input
              ref={fileRef}
              type="file"
              accept=".ics,.ical"
              onChange={handleFile}
              className="hidden"
            />
          </div>

          <div>
            <Label className="text-foreground">Or paste ICS content directly:</Label>
            <Textarea
              placeholder="BEGIN:VCALENDAR&#10;..."
              className="mt-1 font-mono text-xs"
              rows={4}
              onBlur={(e) => handlePaste(e.target.value)}
            />
          </div>

          {result && (
            <div className={`rounded-lg p-4 text-sm ${result.errors.length > 0 && result.imported === 0 ? "bg-red-50 border border-red-200 text-red-700" : result.imported > 0 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"}`}>
              <p className="font-bold mb-2">
                {result.imported > 0
                  ? `✅ Successfully imported ${result.imported} appointment${result.imported !== 1 ? "s" : ""}!`
                  : result.errors.length > 0
                    ? "⚠️ Import Failed"
                    : "No appointments could be imported."}
              </p>
              {result.errors.length > 0 && (
                <ul className="mt-2 text-xs space-y-1 whitespace-pre-wrap">
                  {result.errors.map((err, i) => (
                    <li key={i} className="leading-relaxed">
                      {err === "" ? <br /> : err}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ---- CSV Import Dialog (citas sin crew asignado) ----

function CSVImportDialog() {
  const { clients, addClient, addAppointment, getUnassignedCrew, fetchAppointments } = useAppState()
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith(".csv")) {
      setResult({ imported: 0, errors: ["Por favor sube un archivo .CSV"] })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const text = await file.text()
      const { headers, rows } = parseCSV(text)
      if (headers.length === 0 || rows.length === 0) {
        setResult({ imported: 0, errors: ["El archivo no tiene cabeceras o filas de datos."] })
        setLoading(false)
        return
      }

      const subjectIdx = findHeaderIndex(headers, ["Subject", "Asunto", "Cliente", "Nombre", "Client"])
      const startDateIdx = findHeaderIndex(headers, ["Start Date", "Fecha inicio", "StartDate", "Date"])
      const startTimeIdx = findHeaderIndex(headers, ["Start Time", "Hora inicio", "Start Time", "StartTime", "Time"])
      const endDateIdx = findHeaderIndex(headers, ["End Date", "Fecha fin", "EndDate"])
      const endTimeIdx = findHeaderIndex(headers, ["End Time", "Hora fin", "EndTime"])
      const descIdx = findHeaderIndex(headers, ["Description", "Descripción", "Notes", "Notas"])
      const locationIdx = findHeaderIndex(headers, ["Location", "Ubicación", "Address", "Dirección", "Location"])

      if (subjectIdx < 0) {
        setResult({ imported: 0, errors: ["No se encontró columna para el cliente (Subject / Asunto / Cliente)."] })
        setLoading(false)
        return
      }
      if (startDateIdx < 0) {
        setResult({ imported: 0, errors: ["No se encontró columna de fecha de inicio (Start Date / Fecha inicio)."] })
        setLoading(false)
        return
      }

      const unassignedCrew = await getUnassignedCrew()
      const crewId = unassignedCrew.id
      const errors: string[] = []
      let imported = 0
      const createdClientsByName = new Map<string, string>()

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]
        const clientName = (row[subjectIdx] ?? "").trim()
        if (!clientName) {
          errors.push(`Fila ${i + 2}: sin nombre de cliente (Subject).`)
          continue
        }

        const startDate = row[startDateIdx] ?? ""
        const startTime = row[startTimeIdx] ?? ""
        const endDate = row[endDateIdx] ?? startDate
        const endTime = row[endTimeIdx] ?? startTime

        const startParsed = parseDateTime(startDate, startTime)
        if (!startParsed) {
          errors.push(`Fila ${i + 2}: fecha/hora inválida (${startDate} ${startTime}).`)
          continue
        }

        let durationMinutes = 60
        const endParsed = parseDateTime(endDate, endTime)
        if (endParsed && endParsed.date === startParsed.date) {
          durationMinutes = (endParsed.hour - startParsed.hour) * 60 + (endParsed.minute - startParsed.minute)
          if (durationMinutes <= 0) durationMinutes = 60
        }

        const notes = (descIdx >= 0 ? row[descIdx] ?? "" : "").trim()
        const address = (locationIdx >= 0 ? row[locationIdx] ?? "" : "").trim() || "Sin dirección"

        const key = clientName.toLowerCase()
        let clientId = createdClientsByName.get(key) ?? clients.find((c) => c.name.trim().toLowerCase() === key)?.id
        if (!clientId) {
          try {
            const created = await addClient({
              name: clientName,
              phone: "",
              email: "",
              address,
              city: "",
              state: "MO",
              zip: "",
              sqft: 0,
              bedrooms: 0,
              bathrooms: 0,
              careInstructions: notes.slice(0, 500),
              images: [],
            })
            clientId = created?.id
            if (clientId) createdClientsByName.set(key, clientId)
          } catch {
            errors.push(`Fila ${i + 2}: no se pudo crear cliente "${clientName}".`)
            continue
          }
        }
        if (!clientId) {
          errors.push(`Fila ${i + 2}: no se pudo obtener id de cliente "${clientName}".`)
          continue
        }

        try {
          await addAppointment({
            clientId,
            crewId,
            date: startParsed.date,
            startHour: startParsed.hour,
            startMinute: startParsed.minute,
            durationMinutes,
            status: "scheduled",
            tasks: defaultTasks.map((t) => ({ ...t })),
            notes,
          })
          imported++
        } catch (err) {
          errors.push(`Fila ${i + 2}: no se pudo crear cita para "${clientName}".`)
        }
      }

      await fetchAppointments()
      setResult({ imported, errors })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      setResult({ imported: 0, errors: [`Error al procesar el CSV: ${msg}`] })
    } finally {
      setLoading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (!v) setResult(null)
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-foreground gap-1.5 bg-transparent">
          <FileText className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Import .CSV</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-card text-foreground">
        <DialogHeader>
          <DialogTitle className="text-foreground">Importar citas desde CSV</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Sube un archivo .CSV con columnas como <strong>Subject</strong> (cliente), <strong>Start Date</strong>, <strong>Start Time</strong>, <strong>End Date</strong>, <strong>End Time</strong>, <strong>Description</strong>, <strong>Location</strong>. Las citas se importan <strong>sin crew asignado</strong> (columna &quot;Sin asignar&quot;) y podrás asignar crews después.
          </p>
          <div
            className="rounded-lg border-2 border-dashed border-border p-6 text-center cursor-pointer hover:border-primary/40 hover:bg-muted/50 transition-colors"
            onClick={() => !loading && fileRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
            role="button"
            tabIndex={0}
          >
            {loading ? (
              <p className="text-sm text-muted-foreground">Importando...</p>
            ) : (
              <>
                <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">Haz clic para subir archivo .CSV</p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              onChange={handleFile}
              className="hidden"
            />
          </div>
          {result && (
            <div
              className={`rounded-lg p-4 text-sm ${
                result.errors.length > 0 && result.imported === 0
                  ? "bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/30 dark:border-red-800"
                  : result.imported > 0
                    ? "bg-accent/10 text-accent-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              <p className="font-bold mb-2">
                {result.imported > 0
                  ? `✅ Se importaron ${result.imported} cita${result.imported !== 1 ? "s" : ""} (sin crew asignado).`
                  : result.errors.length > 0
                    ? "⚠️ Errores en la importación"
                    : "No se importó ninguna cita."}
              </p>
              {result.errors.length > 0 && (
                <ul className="mt-2 text-xs space-y-1 max-h-32 overflow-y-auto">
                  {result.errors.slice(0, 15).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {result.errors.length > 15 && (
                    <li>… y {result.errors.length - 15} más.</li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ---- Main Calendar Page ----

export default function CalendarPage() {
  return (
    <AuthGuard>
      <CalendarContent />
    </AuthGuard>
  )
}

function CalendarContent() {
  const {
    crews,
    appointments: allAppointments,
    settings,
    getClient,
    updateAppointment,
    deleteAppointment,
    cancelAppointment,
    realignSchedule,
  } = useAppState()

  const [mounted, setMounted] = useState(false)
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [viewMode, setViewMode] = useState<"daily" | "weekly">("daily")
  const [dragState, setDragState] = useState<{
    aptId: string
    offsetY: number
    crewId: string
  } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const dateStr = currentDate.toISOString().split("T")[0]

  const getDatesForView = useCallback(() => {
    if (viewMode === "daily") return [new Date(currentDate)]
    const start = new Date(currentDate)
    const day = start.getDay()
    start.setDate(start.getDate() - day + 1)
    const dates: Date[] = []
    for (let i = 0; i < 5; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      dates.push(d)
    }
    return dates
  }, [currentDate, viewMode])

  const navigate = (direction: number) => {
    const next = new Date(currentDate)
    next.setDate(next.getDate() + (viewMode === "daily" ? direction : direction * 7))
    setCurrentDate(next)
  }

  const goToToday = () => setCurrentDate(new Date())

  const getAppointmentsForDateCrew = (date: string, crewId: string) => {
    return allAppointments
      .filter((a) => a.date === date && a.crewId === crewId && a.status !== "cancelled")
      .sort((a, b) => a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute))
  }

  const handleDeleteAppointment = (aptId: string) => {
    const apt = allAppointments.find((a) => a.id === aptId)
    if (apt && apt.status === "in-progress") {
      // Don't delete in-progress - cancel instead
      cancelAppointment(aptId)
    } else {
      deleteAppointment(aptId)
    }
  }

  const handleStatusChange = (aptId: string, newStatus: Appointment["status"]) => {
    updateAppointment(aptId, { status: newStatus })
  }

  const handleDragStart = (e: React.DragEvent, aptId: string, crewId: string) => {
    const apt = allAppointments.find((a) => a.id === aptId)
    if (apt?.status === "in-progress" || apt?.status === "completed") return // Can't drag active/completed jobs

    const rect = (e.target as HTMLElement).getBoundingClientRect()
    setDragState({ aptId, offsetY: e.clientY - rect.top, crewId })
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", aptId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e: React.DragEvent, targetCrewId: string, targetDate: string) => {
    e.preventDefault()
    if (!dragState || !gridRef.current) return

    const columnElements = gridRef.current.querySelectorAll("[data-crew-column]")
    let targetElement: Element | null = null

    for (const col of columnElements) {
      if (col.getAttribute("data-crew-column") === targetCrewId && col.getAttribute("data-date-column") === targetDate) {
        targetElement = col
        break
      }
    }

    if (!targetElement) return
    const colRect = targetElement.getBoundingClientRect()
    const relativeY = e.clientY - colRect.top - dragState.offsetY

    const totalMinutesFromStart = (relativeY / HOUR_HEIGHT) * 60
    const snappedMinutes = Math.round(totalMinutesFromStart / 30) * 30
    const newHour = START_HOUR + Math.floor(snappedMinutes / 60)
    const newMinute = snappedMinutes % 60

    if (newHour < START_HOUR || newHour >= END_HOUR) return

    updateAppointment(dragState.aptId, {
      startHour: newHour,
      startMinute: newMinute,
      crewId: targetCrewId,
      date: targetDate,
    })
    setDragState(null)
  }

  const viewDates = getDatesForView()

  const timeSlots: number[] = []
  for (let h = START_HOUR; h < END_HOUR; h++) {
    timeSlots.push(h)
  }

  const totalHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT
  const columnsPerDate = viewMode === "daily" ? crews : crews.slice(0, 3)

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Calendar Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={goToToday} className="text-foreground bg-transparent">
            Today
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => navigate(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => navigate(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <h2 className="text-lg font-semibold text-foreground" suppressHydrationWarning>
            {mounted
              ? viewMode === "daily"
                ? currentDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : `Week of ${viewDates[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${viewDates[viewDates.length - 1].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
              : "\u00A0"}
          </h2>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <AddAppointmentDialog defaultDate={dateStr} />
          <CSVImportDialog />
          <ICSImportDialog />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={realignSchedule} className="text-foreground gap-1.5 bg-transparent">
                  <AlignVerticalDistributeCenter className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Re-align</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Close gaps between appointments (in-progress jobs stay put)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div className="flex rounded-lg border border-border">
            <Button
              variant={viewMode === "daily" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("daily")}
              className={viewMode === "daily" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}
            >
              Day
            </Button>
            <Button
              variant={viewMode === "weekly" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("weekly")}
              className={viewMode === "weekly" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}
            >
              Week
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto" ref={gridRef}>
        <div className="min-w-[700px]">
          {viewDates.map((date) => {
            const dStr = date.toISOString().split("T")[0]
            return (
              <div key={dStr}>
                {viewMode === "weekly" && (
                  <div className="sticky top-0 z-10 bg-muted px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium text-foreground" suppressHydrationWarning>
                      {mounted ? date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }) : "\u00A0"}
                    </p>
                  </div>
                )}
                <div className="flex">
                  {/* Time Gutter */}
                  <div className="w-16 flex-shrink-0 border-r border-border bg-card">
                    <div className="h-10" />
                    <div className="relative" style={{ height: totalHeight }}>
                      {timeSlots.map((hour) => (
                        <div
                          key={hour}
                          className="absolute left-0 right-0 flex items-start justify-end pr-2 -translate-y-2"
                          style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                        >
                          <span className="text-[10px] text-muted-foreground">
                            {formatTime(hour, 0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Crew Columns */}
                  {columnsPerDate.map((crew) => (
                    <CrewColumn
                      key={`${dStr}-${crew.id}`}
                      crew={crew}
                      date={dStr}
                      appointments={getAppointmentsForDateCrew(dStr, crew.id)}
                      timeSlots={timeSlots}
                      totalHeight={totalHeight}
                      bufferMinutes={settings.bufferMinutes}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onDelete={handleDeleteAppointment}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---- Crew Column Component ----

function CrewColumn({
  crew,
  date,
  appointments,
  timeSlots,
  totalHeight,
  bufferMinutes,
  onDragStart,
  onDragOver,
  onDrop,
  onDelete,
  onStatusChange,
}: {
  crew: Crew
  date: string
  appointments: Appointment[]
  timeSlots: number[]
  totalHeight: number
  bufferMinutes: number
  onDragStart: (e: React.DragEvent, aptId: string, crewId: string) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, crewId: string, date: string) => void
  onDelete: (aptId: string) => void
  onStatusChange: (aptId: string, status: Appointment["status"]) => void
}) {
  const { getClient } = useAppState()

  return (
    <div
      className="flex-1 min-w-[200px] border-r border-border last:border-r-0"
      data-crew-column={crew.id}
      data-date-column={date}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, crew.id, date)}
    >
      {/* Crew Header */}
      <div className="sticky top-0 z-10 flex h-10 items-center gap-2 border-b border-border bg-card px-3">
        <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: crew.color }} />
        <span className="text-xs font-semibold text-foreground truncate">{crew.name}</span>
        <span className="text-[10px] text-muted-foreground ml-auto">
          {appointments.length} job{appointments.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Time Grid */}
      <div className="relative" style={{ height: totalHeight }}>
        {timeSlots.map((hour) => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-border/50"
            style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
          />
        ))}
        {timeSlots.map((hour) => (
          <div
            key={`${hour}-half`}
            className="absolute left-0 right-0 border-t border-border/20 border-dashed"
            style={{ top: (hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }}
          />
        ))}

        {/* Appointment Blocks */}
        {appointments.map((apt) => {
          const client = getClient(apt.clientId)
          const top = getTopOffset(apt.startHour, apt.startMinute)
          const height = getBlockHeight(apt.durationMinutes)
          const bufferTop = top - getBlockHeight(bufferMinutes)
          const bufferBottom = top + height
          const isDraggable = apt.status !== "in-progress" && apt.status !== "completed"

          const statusColors: Record<string, string> = {
            scheduled: `${crew.color}15`,
            "in-progress": `${crew.color}30`,
            completed: `${crew.color}08`,
          }

          return (
            <div key={apt.id}>
              {/* Buffer Before */}
              {bufferTop >= 0 && (
                <div
                  className="absolute left-1 right-1 bg-muted/40 rounded border border-dashed border-border/40 flex items-center justify-center"
                  style={{ top: bufferTop, height: getBlockHeight(bufferMinutes) }}
                >
                  <span className="text-[8px] text-muted-foreground/60 flex items-center gap-0.5">
                    <MapPin className="h-2 w-2" />
                    Travel
                  </span>
                </div>
              )}

              {/* Appointment Block */}
              <div
                draggable={isDraggable}
                onDragStart={isDraggable ? (e) => onDragStart(e, apt.id, crew.id) : undefined}
                className={`absolute left-1 right-1 rounded-lg border transition-shadow hover:shadow-md group overflow-hidden ${isDraggable ? "cursor-grab active:cursor-grabbing" : "cursor-default"} ${apt.status === "in-progress" ? "ring-2 ring-accent ring-offset-1" : ""} ${apt.status === "completed" ? "opacity-60" : ""}`}
                style={{
                  top,
                  height: Math.max(height, 40),
                  backgroundColor: statusColors[apt.status] || `${crew.color}15`,
                  borderColor: `${crew.color}40`,
                }}
              >
                <div className="h-full p-2 flex flex-col">
                  <div className="flex items-start justify-between gap-1">
                    <div className="flex items-center gap-1 min-w-0">
                      {isDraggable && <GripVertical className="h-3 w-3 flex-shrink-0 text-muted-foreground/50" />}
                      {apt.status === "in-progress" && <Play className="h-3 w-3 flex-shrink-0 text-accent fill-accent" />}
                      {apt.status === "completed" && <CheckCircle2 className="h-3 w-3 flex-shrink-0 text-accent" />}
                      <span className="text-[11px] font-semibold text-foreground truncate">
                        {client?.name || "Unknown"}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Status actions */}
                      {apt.status === "scheduled" && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onStatusChange(apt.id, "in-progress") }}
                          className="p-0.5 rounded hover:bg-accent/20"
                          title="Start job"
                        >
                          <Play className="h-3 w-3 text-accent" />
                        </button>
                      )}
                      {apt.status === "in-progress" && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onStatusChange(apt.id, "completed") }}
                          className="p-0.5 rounded hover:bg-accent/20"
                          title="Mark complete"
                        >
                          <CheckCircle2 className="h-3 w-3 text-accent" />
                        </button>
                      )}
                      {apt.status !== "completed" && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onDelete(apt.id) }}
                          className="p-0.5 rounded hover:bg-destructive/10"
                          title={apt.status === "in-progress" ? "Cancel job" : "Delete"}
                        >
                          {apt.status === "in-progress" ? (
                            <XCircle className="h-3 w-3 text-destructive" />
                          ) : (
                            <Trash2 className="h-3 w-3 text-destructive" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="h-2.5 w-2.5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">
                      {formatTime(apt.startHour, apt.startMinute)} -{" "}
                      {formatTime(
                        Math.floor((apt.startHour * 60 + apt.startMinute + apt.durationMinutes) / 60),
                        (apt.startHour * 60 + apt.startMinute + apt.durationMinutes) % 60
                      )}
                    </span>
                  </div>
                  {height > 55 && (
                    <Badge
                      variant="outline"
                      className={`mt-1 w-fit text-[9px] px-1 py-0 ${
                        apt.status === "in-progress"
                          ? "border-accent text-accent"
                          : apt.status === "completed"
                            ? "border-accent/50 text-accent/70"
                            : "border-current"
                      }`}
                      style={apt.status === "scheduled" ? { color: crew.color } : undefined}
                    >
                      {apt.status === "in-progress" ? "In Progress" : apt.status === "completed" ? "Done" : "Scheduled"}
                    </Badge>
                  )}
                  {height > 80 && apt.notes && (
                    <p className="text-[9px] text-muted-foreground mt-1 truncate">{apt.notes}</p>
                  )}
                </div>
              </div>

              {/* Buffer After */}
              <div
                className="absolute left-1 right-1 bg-muted/40 rounded border border-dashed border-border/40 flex items-center justify-center"
                style={{ top: bufferBottom, height: getBlockHeight(bufferMinutes) }}
              >
                <span className="text-[8px] text-muted-foreground/60 flex items-center gap-0.5">
                  <MapPin className="h-2 w-2" />
                  Travel
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
