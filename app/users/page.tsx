"use client"

import { AuthGuard } from "@/components/auth-guard"
import { useState, useEffect } from "react"
import { useAppState } from "@/lib/app-context"
import { Trash2, Edit2, Plus, Eye, EyeOff, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle, CheckCircle2 } from "lucide-react"

interface UserData {
  id: string
  email: string
  name: string
  role: "super_admin" | "admin" | "manager" | "crew" | "user"
  status: "active" | "inactive" | "suspended"
  lastLogin?: string
  createdAt: string
}

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Administrator",
  manager: "Manager",
  crew: "Crew Member",
  user: "User",
}

const ROLE_COLORS = {
  super_admin: "bg-red-100 text-red-800",
  admin: "bg-blue-100 text-blue-800",
  manager: "bg-purple-100 text-purple-800",
  crew: "bg-green-100 text-green-800",
  user: "bg-gray-100 text-gray-800",
}

export default function UsersPage() {
  return (
    <AuthGuard>
      <UsersContent />
    </AuthGuard>
  )
}

function UsersContent() {
  const { user: currentUser } = useAppState()
  const [users, setUsers] = useState<UserData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showDialog, setShowDialog] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    password: "",
    role: "user" as const,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error("No se pudo cargar los usuarios")
      }

      const data = await response.json()
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando usuarios")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.email || !formData.name) {
      setError("Email y nombre son requeridos")
      return
    }

    if (!editingId && !formData.password) {
      setError("Contraseña requerida para nuevo usuario")
      return
    }

    try {
      const token = localStorage.getItem("token")
      const method = editingId ? "PUT" : "POST"
      const endpoint = editingId ? `/api/users/${editingId}` : "/api/users"
      const body = editingId
        ? { name: formData.name, role: formData.role }
        : formData

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error al guardar usuario")
      }

      setSuccess(
        editingId
          ? "Usuario actualizado exitosamente"
          : "Usuario creado exitosamente"
      )
      setFormData({ email: "", name: "", password: "", role: "user" })
      setEditingId(null)
      setShowDialog(false)
      setTimeout(() => fetchUsers(), 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar")
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este usuario?")) return

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error("No se pudo eliminar el usuario")
      }

      setSuccess("Usuario eliminado exitosamente")
      setTimeout(() => fetchUsers(), 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar")
    }
  }

  const handleEdit = (userData: UserData) => {
    setEditingId(userData.id)
    setFormData({
      email: userData.email,
      name: userData.name,
      password: "",
      role: userData.role as any,
    })
    setShowDialog(true)
  }

  const isAdmin = currentUser?.role === "super_admin" || currentUser?.role === "admin"

  if (!isAdmin) {
    return (
      <div className="p-6">
        <Card className="border-red-200">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-3" />
            <p className="text-red-600 font-semibold">Acceso Denegado</p>
            <p className="text-sm text-muted-foreground">
              Solo administradores pueden gestionar usuarios
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            User Management
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage system users, roles, and permissions.
          </p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingId(null)
                setFormData({ email: "", name: "", password: "", role: "user" })
              }}
              className="bg-primary text-primary-foreground gap-1.5"
            >
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit User" : "Create New User"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-3 p-3 bg-red-50/50 border border-red-200/50 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-3 p-3 bg-green-50/50 border border-green-200/50 rounded-lg">
                  <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <p className="text-sm text-green-600">{success}</p>
                </div>
              )}

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  disabled={!!editingId}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              {!editingId && (
                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="role">Role</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, role: value })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currentUser?.role === "super_admin" && (
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                    )}
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="crew">Crew Member</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary text-primary-foreground">
                  {editingId ? "Update User" : "Create User"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Users Table */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">All Users</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Cargando usuarios...</p>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground">No users found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-sm">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-sm">
                      Email
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-sm">
                      Role
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-sm">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-sm">
                      Last Login
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-border hover:bg-muted/50"
                    >
                      <td className="py-3 px-4 text-sm">{u.name}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {u.email}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={ROLE_COLORS[u.role]}>
                          {ROLE_LABELS[u.role]}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className={
                            u.status === "active"
                              ? "border-green-200 text-green-700 bg-green-50/50"
                              : u.status === "inactive"
                                ? "border-gray-200 text-gray-700 bg-gray-50/50"
                                : "border-red-200 text-red-700 bg-red-50/50"
                          }
                        >
                          {u.status === "active" && (
                            <Check className="w-3 h-3 mr-1" />
                          )}
                          {u.status === "suspended" && (
                            <X className="w-3 h-3 mr-1" />
                          )}
                          {u.status.charAt(0).toUpperCase() + u.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {u.lastLogin
                          ? new Date(u.lastLogin).toLocaleDateString()
                          : "Never"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(u)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(u.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Reference */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Role Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={ROLE_COLORS.super_admin}>
                  {ROLE_LABELS.super_admin}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Full system access, can manage all users and settings
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={ROLE_COLORS.admin}>
                  {ROLE_LABELS.admin}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Administrative access, can manage most features
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={ROLE_COLORS.manager}>
                  {ROLE_LABELS.manager}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Can manage crews and appointments
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={ROLE_COLORS.crew}>
                  {ROLE_LABELS.crew}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Crew members can view and update their appointments
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
