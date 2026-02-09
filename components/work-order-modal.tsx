"use client"

import { useRef } from "react"
import {
  X,
  Printer,
  Phone,
  Mail,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  AlertCircle,
  CheckSquare,
  Square,
  Clock,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { appointments, getClient, getCrew } from "@/lib/store"

function formatTime(hour: number, minute: number) {
  const period = hour >= 12 ? "PM" : "AM"
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${h}:${minute.toString().padStart(2, "0")} ${period}`
}

export function WorkOrderModal({
  appointmentId,
  onClose,
}: {
  appointmentId: string
  onClose: () => void
}) {
  const printRef = useRef<HTMLDivElement>(null)
  const apt = appointments.find((a) => a.id === appointmentId)

  if (!apt) return null

  const client = getClient(apt.clientId)
  const crew = getCrew(apt.crewId)

  if (!client || !crew) return null

  const endHour = Math.floor(
    (apt.startHour * 60 + apt.startMinute + apt.durationMinutes) / 60
  )
  const endMinute =
    (apt.startHour * 60 + apt.startMinute + apt.durationMinutes) % 60

  // Include 30-min buffer for arrival window
  const arrivalStartMinutes = apt.startHour * 60 + apt.startMinute - 30
  const arrivalEndMinutes = apt.startHour * 60 + apt.startMinute
  const arrivalStart = formatTime(
    Math.floor(Math.max(arrivalStartMinutes, 0) / 60),
    Math.max(arrivalStartMinutes, 0) % 60
  )
  const arrivalEnd = formatTime(
    Math.floor(arrivalEndMinutes / 60),
    arrivalEndMinutes % 60
  )

  const handlePrint = () => {
    if (!printRef.current) return
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Work Order - ${client.name}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 32px;
              color: #1a1a2e;
              max-width: 210mm;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 24px;
              padding-bottom: 16px;
              border-bottom: 3px solid #1e3a8a;
            }
            .logo { font-size: 24px; font-weight: 800; color: #1e3a8a; }
            .logo-sub { font-size: 10px; color: #6b7280; font-weight: 500; }
            .order-id { font-size: 12px; color: #6b7280; text-align: right; }
            .section { margin-bottom: 20px; }
            .section-title {
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #1e3a8a;
              margin-bottom: 8px;
              padding-bottom: 4px;
              border-bottom: 1px solid #e5e7eb;
            }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            .info-row { display: flex; align-items: center; gap: 8px; font-size: 13px; margin-bottom: 6px; }
            .info-label { font-weight: 600; min-width: 100px; }
            .checklist { list-style: none; padding: 0; }
            .checklist li {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 6px 0;
              font-size: 13px;
              border-bottom: 1px solid #f3f4f6;
            }
            .checkbox {
              width: 14px;
              height: 14px;
              border: 1.5px solid #1e3a8a;
              border-radius: 2px;
              flex-shrink: 0;
            }
            .care-box {
              background: #fef9c3;
              border: 1px solid #facc15;
              border-radius: 6px;
              padding: 12px;
              font-size: 13px;
            }
            .arrival-box {
              background: #dbeafe;
              border: 1px solid #93c5fd;
              border-radius: 6px;
              padding: 12px;
              font-size: 13px;
              font-weight: 600;
              text-align: center;
            }
            .footer {
              margin-top: 32px;
              padding-top: 16px;
              border-top: 1px solid #e5e7eb;
              font-size: 10px;
              color: #9ca3af;
              text-align: center;
            }
            .signature-section {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 32px;
              margin-top: 24px;
            }
            .signature-line {
              border-bottom: 1px solid #d1d5db;
              padding-bottom: 4px;
              margin-top: 40px;
              font-size: 11px;
              color: #6b7280;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          ${printRef.current.innerHTML}
          <script>window.print(); window.close();</script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-auto rounded-xl bg-card shadow-2xl border border-border">
        {/* Modal Controls */}
        <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card p-4 rounded-t-xl z-10">
          <h3 className="text-base font-semibold text-foreground">Work Order Preview</h3>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-primary text-primary-foreground gap-1.5">
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-muted-foreground">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Printable Content */}
        <div ref={printRef} className="p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-6 pb-4 border-b-[3px] border-primary">
            <div>
              <div className="logo text-2xl font-extrabold text-primary">
                AllClean Masters
              </div>
              <div className="logo-sub text-[10px] text-muted-foreground font-medium">
                Professional Cleaning Services - Kansas City Metro
              </div>
            </div>
            <div className="order-id text-right text-xs text-muted-foreground">
              <p className="font-bold text-foreground">Work Order #{apt.id.toUpperCase()}</p>
              <p>Date: {apt.date}</p>
              <p>Generated: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Arrival Window */}
          <div className="arrival-box mb-6 rounded-lg bg-primary/10 border border-primary/20 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Arrival Window (30-Min Buffer)</p>
            <p className="text-base font-bold text-primary">
              {arrivalStart} - {arrivalEnd}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Service: {formatTime(apt.startHour, apt.startMinute)} - {formatTime(endHour, endMinute)}
              {" "}({apt.durationMinutes} min)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Client Info */}
            <div className="section">
              <div className="section-title text-[11px] font-bold uppercase tracking-wider text-primary mb-2 pb-1 border-b border-border">
                Client Information
              </div>
              <div className="space-y-1.5">
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Name:</span>
                  {client.name}
                </div>
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Phone:</span>
                  {client.phone}
                </div>
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Email:</span>
                  {client.email}
                </div>
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Address:</span>
                  {client.address}, {client.city}, {client.state} {client.zip}
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div className="section">
              <div className="section-title text-[11px] font-bold uppercase tracking-wider text-primary mb-2 pb-1 border-b border-border">
                Property Details
              </div>
              <div className="space-y-1.5">
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Sq Footage:</span>
                  {client.sqft.toLocaleString()} sq ft
                </div>
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Bedrooms:</span>
                  {client.bedrooms}
                </div>
                <div className="info-row flex items-center gap-2 text-sm text-foreground">
                  <span className="info-label font-semibold text-muted-foreground">Bathrooms:</span>
                  {client.bathrooms}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Crew */}
          <div className="section mb-6">
            <div className="section-title text-[11px] font-bold uppercase tracking-wider text-primary mb-2 pb-1 border-b border-border">
              Assigned Crew
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
              <div
                className="h-4 w-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: crew.color }}
              />
              <div>
                <p className="text-sm font-semibold text-foreground">{crew.name}</p>
                <p className="text-xs text-muted-foreground">
                  {crew.members.join(", ")}
                </p>
              </div>
            </div>
          </div>

          {/* Care Instructions */}
          {client.careInstructions && (
            <div className="care-box mb-6 rounded-lg bg-accent/10 border border-accent/30 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent mb-1">
                Special Care Instructions
              </p>
              <p className="text-sm text-foreground">{client.careInstructions}</p>
            </div>
          )}

          {/* Task Checklist */}
          <div className="section mb-6">
            <div className="section-title text-[11px] font-bold uppercase tracking-wider text-primary mb-2 pb-1 border-b border-border">
              Task Checklist
            </div>
            <ul className="checklist space-y-0">
              {apt.tasks.map((task, i) => (
                <li key={i} className="flex items-center gap-2 py-1.5 border-b border-border/30 text-sm text-foreground">
                  <div className="checkbox w-3.5 h-3.5 border-[1.5px] border-primary rounded-sm flex-shrink-0" />
                  {task.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Signature Section */}
          <div className="signature-section grid grid-cols-2 gap-8 mt-8">
            <div>
              <div className="signature-line border-b border-border pb-1 mt-10 text-[11px] text-muted-foreground">
                Crew Leader Signature
              </div>
            </div>
            <div>
              <div className="signature-line border-b border-border pb-1 mt-10 text-[11px] text-muted-foreground">
                Client Signature (Optional)
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="footer mt-8 pt-4 border-t border-border text-center text-[10px] text-muted-foreground">
            AllClean Masters - Professional Cleaning Services | Kansas City Metro Area | (816) 555-CLEAN | info@allcleanmasters.com
          </div>
        </div>
      </div>
    </div>
  )
}
