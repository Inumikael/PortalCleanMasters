"use client"

import { useState, useEffect } from "react"
import {
  Users,
  User,
  Camera,
  FileText,
  CalendarDays,
  Clock,
  Phone,
  MapPin,
  Plus,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit2,
} from "lucide-react"
import { useAppState } from "@/lib/app-context"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import type { CrewMember } from "@/lib/app-context"

function formatTime(hour: number, minute: number) {
  const period = hour >= 12 ? "PM" : "AM"
  const h = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${h}:${minute.toString().padStart(2, "0")} ${period}`
}

export default function CrewsPage() {
  return (
    <AuthGuard>
      <CrewsContent />
    </AuthGuard>
  )
}

const emptyMemberForm = { name: "", role: "", phone: "" }

function CrewsContent() {
  const {
    crews,
    appointments,
    addCrew,
    deleteCrew,
    addCrewMember,
    updateCrewMember,
    deleteCrewMember,
    isLoading,
  } = useAppState()
  const [expandedCrew, setExpandedCrew] = useState<string | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [newCrewName, setNewCrewName] = useState("")
  const [newCrewColor, setNewCrewColor] = useState("hsl(224, 58%, 33%)")
  const [showAddMemberDialog, setShowAddMemberDialog] = useState<string | null>(null)
  const [addMemberForm, setAddMemberForm] = useState(emptyMemberForm)
  const [editingMember, setEditingMember] = useState<{ member: CrewMember; crewId: string } | null>(null)
  const [editMemberForm, setEditMemberForm] = useState(emptyMemberForm)

  const todayStr = new Date().toISOString().split("T")[0]

  useEffect(() => {
    if (crews.length > 0 && !expandedCrew) {
      setExpandedCrew(crews[0].id)
    }
  }, [crews, expandedCrew])

  const handleCreateCrew = async () => {
    if (!newCrewName.trim()) return
    await addCrew({
      name: newCrewName,
      color: newCrewColor,
      members: [],
    })
    setNewCrewName("")
    setNewCrewColor("hsl(224, 58%, 33%)")
    setShowDialog(false)
  }

  const handleAddMember = async (crewId: string) => {
    if (!addMemberForm.name.trim() || !addMemberForm.role.trim() || !addMemberForm.phone.trim()) return
    await addCrewMember(crewId, {
      name: addMemberForm.name.trim(),
      role: addMemberForm.role.trim(),
      phone: addMemberForm.phone.trim(),
      documents: [],
    })
    setAddMemberForm(emptyMemberForm)
    setShowAddMemberDialog(null)
  }

  const handleEditMember = async () => {
    if (!editingMember || !editMemberForm.name.trim() || !editMemberForm.role.trim() || !editMemberForm.phone.trim())
      return
    await updateCrewMember(editingMember.member.id, {
      name: editMemberForm.name.trim(),
      role: editMemberForm.role.trim(),
      phone: editMemberForm.phone.trim(),
    })
    setEditingMember(null)
    setEditMemberForm(emptyMemberForm)
  }

  const handleDeleteMember = async (member: CrewMember) => {
    if (!confirm(`¿Eliminar a ${member.name} del equipo?`)) return
    await deleteCrewMember(member.id)
  }

  if (isLoading) {
    return <div className="p-6">Cargando equipos...</div>
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground text-balance">
            Cleaning Crews
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your teams, view schedules, and track performance.
          </p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground gap-1.5">
              <Plus className="h-4 w-4" />
              Add Crew
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Crew</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Crew Name</label>
                <Input
                  placeholder="e.g., Alpha Team"
                  value={newCrewName}
                  onChange={(e) => setNewCrewName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    "hsl(224, 58%, 33%)",
                    "hsl(160, 84%, 39%)",
                    "hsl(344, 84%, 43%)",
                    "hsl(262, 80%, 50%)",
                  ].map((color) => (
                    <button
                      key={color}
                      className="w-8 h-8 rounded-lg border-2 transition-all"
                      style={{
                        backgroundColor: color,
                        borderColor: newCrewColor === color ? "#000" : "transparent",
                      }}
                      onClick={() => setNewCrewColor(color)}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateCrew}>Create Crew</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Crew Overview Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{crews.length}</p>
                <p className="text-xs text-muted-foreground">Total Crews</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <User className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {crews.reduce((sum, c) => sum + (c.members?.length || 0), 0)}
                </p>
                <p className="text-xs text-muted-foreground">Total Members</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10">
                <CalendarDays className="h-5 w-5 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {appointments.filter((a) => a.date === todayStr && a.status !== "cancelled").length}
                </p>
                <p className="text-xs text-muted-foreground">Jobs Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Crew Cards */}
      <div className="space-y-4">
        {crews.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No crews created yet. Add one to get started!</p>
            </CardContent>
          </Card>
        ) : (
          crews.map((crew) => {
            const isExpanded = expandedCrew === crew.id
            const crewAppointments = appointments.filter(
              (a) => a.crewId === crew.id && a.status !== "cancelled"
            )
            const todayJobs = crewAppointments.filter((a) => a.date === todayStr)
            const completed = todayJobs.filter((a) => a.status === "completed").length
            const progress = todayJobs.length > 0 ? (completed / todayJobs.length) * 100 : 0

            return (
              <Card key={crew.id} className="border-border overflow-hidden">
                {/* Crew Header */}
                <button
                  type="button"
                  onClick={() => setExpandedCrew(isExpanded ? null : crew.id)}
                  className="w-full text-left"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-4 w-1 rounded-full"
                          style={{ backgroundColor: crew.color }}
                        />
                        <CardTitle className="text-base font-semibold text-foreground">
                          {crew.name}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                          {crew.members?.length || 0} members
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {completed}/{todayJobs.length} done today
                          </span>
                          <Progress value={progress} className="w-20 h-1.5" />
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </button>

                {isExpanded && (
                  <CardContent className="pt-0 space-y-6">
                    <Separator />

                    {/* Team Members */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Team Members
                        </h4>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                          onClick={() => {
                            setShowAddMemberDialog(crew.id)
                            setAddMemberForm(emptyMemberForm)
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Añadir persona
                        </Button>
                      </div>
                      {crew.members && crew.members.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {crew.members.map((member) => (
                            <div
                              key={member.id}
                              className="flex items-center gap-3 rounded-lg border border-border p-3 group"
                            >
                              <Avatar className="h-10 w-10 border-2 shrink-0" style={{ borderColor: crew.color }}>
                                <AvatarFallback
                                  className="text-xs font-bold text-primary-foreground"
                                  style={{ backgroundColor: crew.color }}
                                >
                                  {(member.name || "")
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">{member.name}</p>
                                <p className="text-xs text-muted-foreground">{member.role || "Team Member"}</p>
                                {member.phone && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <Phone className="h-3 w-3" />
                                    {member.phone}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8"
                                  onClick={() => {
                                    setEditingMember({ member, crewId: crew.id })
                                    setEditMemberForm({
                                      name: member.name,
                                      role: member.role || "",
                                      phone: member.phone || "",
                                    })
                                  }}
                                >
                                  <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                  onClick={() => handleDeleteMember(member)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No hay miembros en este equipo. Añade personas con el botón anterior.</p>
                      )}
                    </div>

                    {/* Today's Schedule */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                        {"Today's Schedule"}
                      </h4>
                      {todayJobs.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No jobs scheduled for today.</p>
                      ) : (
                        <div className="space-y-2">
                          {todayJobs.map((apt) => {
                            return (
                              <div
                                key={apt.id}
                                className="flex items-center justify-between rounded-lg border border-border p-3"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-foreground">
                                      Appointment {apt.id.substring(0, 8)}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {formatTime(apt.startHour, apt.startMinute)} -{" "}
                                      {formatTime(
                                        Math.floor(
                                          (apt.startHour * 60 +
                                            apt.startMinute +
                                            apt.durationMinutes) /
                                            60
                                        ),
                                        (apt.startHour * 60 +
                                          apt.startMinute +
                                          apt.durationMinutes) %
                                          60
                                      )}{" "}
                                      &middot; {apt.durationMinutes} min
                                    </p>
                                  </div>
                                </div>
                                <Badge
                                  variant="outline"
                                  className={
                                    apt.status === "completed"
                                      ? "text-accent border-accent"
                                      : apt.status === "in-progress"
                                        ? "text-primary border-primary"
                                        : "text-muted-foreground"
                                  }
                                >
                                  {apt.status}
                                </Badge>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>

                    {/* Upcoming Jobs */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                        Upcoming Jobs
                      </h4>
                      {crewAppointments
                        .filter((a) => a.date > todayStr)
                        .slice(0, 3)
                        .map((apt) => {
                          return (
                            <div
                              key={apt.id}
                              className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
                            >
                              <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">{apt.date}</span>
                              <span className="text-xs font-medium text-foreground">
                                Appointment
                              </span>
                              <span className="text-xs text-muted-foreground ml-auto">
                                {formatTime(apt.startHour, apt.startMinute)}
                              </span>
                            </div>
                          )
                        })}
                      {crewAppointments.filter((a) => a.date > todayStr).length === 0 && (
                        <p className="text-sm text-muted-foreground">No upcoming jobs.</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteCrew(crew.id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Crew
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            )
          })
        )}
      </div>

      {/* Dialog: Añadir persona al crew */}
      <Dialog open={!!showAddMemberDialog} onOpenChange={(open) => !open && setShowAddMemberDialog(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Añadir persona al equipo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="add-name">Nombre</Label>
              <Input
                id="add-name"
                placeholder="Ej. María García"
                value={addMemberForm.name}
                onChange={(e) => setAddMemberForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-role">Rol / Cargo</Label>
              <Input
                id="add-role"
                placeholder="Ej. Líder de equipo, Limpiador"
                value={addMemberForm.role}
                onChange={(e) => setAddMemberForm((f) => ({ ...f, role: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-phone">Teléfono</Label>
              <Input
                id="add-phone"
                placeholder="Ej. (816) 555-1234"
                value={addMemberForm.phone}
                onChange={(e) => setAddMemberForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddMemberDialog(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => showAddMemberDialog && handleAddMember(showAddMemberDialog)}
              disabled={!addMemberForm.name.trim() || !addMemberForm.role.trim() || !addMemberForm.phone.trim()}
            >
              Añadir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Editar miembro */}
      <Dialog open={!!editingMember} onOpenChange={(open) => !open && setEditingMember(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Editar persona</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nombre</Label>
              <Input
                id="edit-name"
                value={editMemberForm.name}
                onChange={(e) => setEditMemberForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role">Rol / Cargo</Label>
              <Input
                id="edit-role"
                value={editMemberForm.role}
                onChange={(e) => setEditMemberForm((f) => ({ ...f, role: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">Teléfono</Label>
              <Input
                id="edit-phone"
                value={editMemberForm.phone}
                onChange={(e) => setEditMemberForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMember(null)}>
              Cancelar
            </Button>
            <Button
              onClick={handleEditMember}
              disabled={!editMemberForm.name.trim() || !editMemberForm.role.trim() || !editMemberForm.phone.trim()}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
