"use client"

import { AuthGuard } from "@/components/auth-guard"
import { useState } from "react"
import { useAppState } from "@/lib/app-context"
import { Shield, Clock, Eye, EyeOff } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, CheckCircle2 } from "lucide-react"

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  )
}

function SettingsContent() {
  const { settings, updateSettings, changePassword: changePasswordContext, isLoading } = useAppState()
  
  // Business Info
  const [businessName, setBusinessName] = useState(settings?.businessName || "AllClean Masters")
  const [businessPhone, setBusinessPhone] = useState(settings?.phone || "(816) 555-CLEAN")
  const [businessEmail, setBusinessEmail] = useState(settings?.email || "info@allcleanmasters.com")
  const [serviceArea, setServiceArea] = useState(settings?.serviceArea || "Kansas City Metro (KS & MO)")
  
  // Scheduling
  const [bufferMinutes, setBufferMinutes] = useState(settings?.bufferMinutes || 30)
  const [autoOptimize, setAutoOptimize] = useState(settings?.autoOptimize || true)
  const [workStartHour, setWorkStartHour] = useState(settings?.workStartHour || 6)
  const [workEndHour, setWorkEndHour] = useState(settings?.workEndHour || 20)
  
  // Password Change
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  // UI State
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const handleSaveBusinessInfo = async () => {
    setIsSaving(true)
    setErrorMessage("")
    setSuccessMessage("")
    
    try {
      await updateSettings({
        businessName,
        phone: businessPhone,
        email: businessEmail,
        serviceArea,
      })
      setSuccessMessage("Business information updated successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error updating settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveScheduling = async () => {
    setIsSaving(true)
    setErrorMessage("")
    setSuccessMessage("")
    
    try {
      await updateSettings({
        bufferMinutes,
        autoOptimize,
        workStartHour,
        workEndHour,
      })
      setSuccessMessage("Scheduling preferences updated successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error updating settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage("")
    setSuccessMessage("")

    if (!currentPassword) {
      setErrorMessage("Current password is required")
      return
    }

    if (!newPassword || !confirmPassword) {
      setErrorMessage("New password and confirmation are required")
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirmation do not match")
      return
    }

    if (newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long")
      return
    }

    if (newPassword === currentPassword) {
      setErrorMessage("New password must be different from current password")
      return
    }

    setIsChangingPassword(true)

    try {
      await changePasswordContext(currentPassword, newPassword)
      setSuccessMessage("Password changed successfully!")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error changing password")
    } finally {
      setIsChangingPassword(false)
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground text-balance">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your business configuration and preferences.</p>
      </div>

      {/* Business Info */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-foreground">Business Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {successMessage && (
            <div className="flex items-center gap-3 p-3 bg-green-50/50 border border-green-200/50 rounded-lg">
              <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
              <p className="text-sm text-green-600">{successMessage}</p>
            </div>
          )}
          {errorMessage && (
            <div className="flex items-center gap-3 p-3 bg-red-50/50 border border-red-200/50 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-600">{errorMessage}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bizName" className="text-foreground">Business Name</Label>
              <Input 
                id="bizName" 
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-1" 
              />
            </div>
            <div>
              <Label htmlFor="bizPhone" className="text-foreground">Phone</Label>
              <Input 
                id="bizPhone" 
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                className="mt-1" 
              />
            </div>
            <div>
              <Label htmlFor="bizEmail" className="text-foreground">Email</Label>
              <Input 
                id="bizEmail" 
                type="email"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                className="mt-1" 
              />
            </div>
            <div>
              <Label htmlFor="serviceArea" className="text-foreground">Service Area</Label>
              <Input 
                id="serviceArea" 
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                className="mt-1" 
              />
            </div>
          </div>
          <Button 
            onClick={handleSaveBusinessInfo}
            disabled={isSaving}
            className="bg-primary text-primary-foreground"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Scheduling Preferences */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold text-foreground">Scheduling</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Travel Buffer Time</p>
              <p className="text-xs text-muted-foreground">Auto-add buffer before and after appointments</p>
            </div>
            <div className="flex items-center gap-2">
              <Input 
                type="number"
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(parseInt(e.target.value))}
                className="w-16 text-center" 
              />
              <span className="text-xs text-muted-foreground">min</span>
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Auto-Optimize Gaps</p>
              <p className="text-xs text-muted-foreground">Automatically close schedule gaps</p>
            </div>
            <Switch 
              checked={autoOptimize}
              onCheckedChange={setAutoOptimize}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Working Hours</p>
              <p className="text-xs text-muted-foreground">Default daily work window</p>
            </div>
            <div className="flex items-center gap-2">
              <Input 
                type="number"
                min="0"
                max="23"
                value={workStartHour}
                onChange={(e) => setWorkStartHour(parseInt(e.target.value))}
                className="w-16 text-center text-sm" 
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input 
                type="number"
                min="0"
                max="23"
                value={workEndHour}
                onChange={(e) => setWorkEndHour(parseInt(e.target.value))}
                className="w-16 text-center text-sm" 
              />
            </div>
          </div>
          <Button 
            onClick={handleSaveScheduling}
            disabled={isSaving}
            className="bg-primary text-primary-foreground"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold text-foreground">Change Password</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <Label htmlFor="currentPassword" className="text-foreground">Current Password</Label>
              <div className="relative mt-1">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Enter your current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isChangingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="newPassword" className="text-foreground">New Password</Label>
              <div className="relative mt-1">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter your new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isChangingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-foreground">Confirm New Password</Label>
              <div className="relative mt-1">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isChangingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit"
              disabled={isChangingPassword}
              className="bg-primary text-primary-foreground"
            >
              {isChangingPassword ? "Changing password..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
