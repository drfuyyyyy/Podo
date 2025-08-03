"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Calendar,
  Clock,
  User,
  Plus,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  Save,
  Euro,
  CheckCircle,
  Timer,
  X,
} from "lucide-react"
import { storage, type Appointment } from "@/lib/storage"
import { useWorkMode } from "@/app/page"

interface AgendaViewProps {
  onNavigate?: (view: string) => void
}

export default function AgendaView({ onNavigate }: AgendaViewProps) {
  const { workMode, workTimer, showNotification } = useWorkMode()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("day")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [todayStats, setTodayStats] = useState({
    completed: 0,
    remaining: 0,
    revenue: 0,
    workTime: 0,
  })

  useEffect(() => {
    loadAppointments()
    calculateTodayStats()
  }, [selectedDate])

  const loadAppointments = () => {
    const data = storage.getData()
    const dateStr = selectedDate.toISOString().split("T")[0]

    console.log("🔍 Recherche RDV pour la date:", dateStr)
    console.log("📊 Tous les RDV dans la base:", data.appointments)

    // Correction: filtrer correctement par date
    const dayAppointments = data.appointments.filter((apt) => {
      console.log(`Comparaison: ${apt.date} === ${dateStr} ?`, apt.date === dateStr)
      return apt.date === dateStr
    })

    console.log("✅ RDV trouvés pour ce jour:", dayAppointments)
    setAppointments(dayAppointments)

    // Créer des RDV de test si aucun n'existe
    if (data.appointments.length === 0) {
      console.log("🚀 Création de RDV de test...")
      createTestAppointments()
    }
  }

  const createTestAppointments = () => {
    const today = new Date().toISOString().split("T")[0]
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    const testAppointments = [
      {
        patientId: "test-1",
        patientName: "Marie Dubois",
        date: today,
        time: "09:00",
        duration: 45,
        consultationType: "Pédicurie (AMK)",
        ngapCode: "AMK",
        status: "confirmed" as const,
        notes: "Ongle incarné pied droit",
        cost: 27,
        paid: false,
        smsReminder: true,
        emailReminder: true,
      },
      {
        patientId: "test-2",
        patientName: "Jean Martin",
        date: today,
        time: "10:30",
        duration: 60,
        consultationType: "Consultation podologique",
        ngapCode: "AMC",
        status: "confirmed" as const,
        notes: "Bilan podologique complet",
        cost: 50,
        paid: true,
        smsReminder: true,
        emailReminder: false,
      },
      {
        patientId: "test-3",
        patientName: "Sophie Laurent",
        date: tomorrow,
        time: "14:00",
        duration: 30,
        consultationType: "Suivi diabétique",
        ngapCode: "AMK",
        status: "pending" as const,
        notes: "Contrôle mensuel",
        cost: 27,
        paid: false,
        smsReminder: true,
        emailReminder: true,
      },
    ]

    testAppointments.forEach((apt) => {
      storage.addAppointment(apt)
    })

    showNotification("📅 RDV de démonstration créés !", "appointment")
    loadAppointments()
  }

  const calculateTodayStats = () => {
    const data = storage.getData()
    const today = new Date().toISOString().split("T")[0]
    const todayAppointments = data.appointments.filter((apt) => apt.date === today)

    const completed = todayAppointments.filter((apt) => apt.status === "completed").length
    const remaining = todayAppointments.filter((apt) => apt.status === "confirmed" || apt.status === "pending").length
    const revenue = todayAppointments
      .filter((apt) => apt.status === "completed")
      .reduce((sum, apt) => sum + apt.cost, 0)

    setTodayStats({
      completed,
      remaining,
      revenue,
      workTime: workTimer,
    })
  }

  const formatWorkTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const timeSlots = Array.from({ length: 18 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8
    const minute = (i % 2) * 30
    return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
  })

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment({ ...appointment })
    setIsEditDialogOpen(true)
  }

  const handleSaveAppointment = () => {
    if (!editingAppointment) return

    const updatedAppointment = storage.updateAppointment(editingAppointment.id, editingAppointment)
    if (updatedAppointment) {
      loadAppointments()
      calculateTodayStats()
      setIsEditDialogOpen(false)
      setEditingAppointment(null)

      showNotification("✅ RDV modifié avec succès !", "appointment")
    }
  }

  const handleDeleteAppointment = (appointmentId: string) => {
    const success = storage.deleteAppointment(appointmentId)
    if (success) {
      loadAppointments()
      calculateTodayStats()
      setIsDeleteDialogOpen(false)
      setAppointmentToDelete(null)
      showNotification("🗑️ RDV supprimé", "reminder")
    }
  }

  const navigateDate = (direction: "prev" | "next" | "today") => {
    const newDate = new Date(selectedDate)

    if (direction === "prev") {
      newDate.setDate(newDate.getDate() - 1)
    } else if (direction === "next") {
      newDate.setDate(newDate.getDate() + 1)
    } else {
      return setSelectedDate(new Date())
    }

    setSelectedDate(newDate)
  }

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
    const [showMenu, setShowMenu] = useState(false)

    return (
      <div className="absolute left-2 right-2 top-1">
        <Card
          className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 hover:shadow-lg transition-all duration-300 cursor-pointer group"
          onClick={() => setShowMenu(!showMenu)}
        >
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-sm">{appointment.time}</span>
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{appointment.patientName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    appointment.status === "confirmed"
                      ? "default"
                      : appointment.status === "completed"
                        ? "secondary"
                        : "outline"
                  }
                >
                  {appointment.status === "confirmed"
                    ? "Confirmé"
                    : appointment.status === "completed"
                      ? "Terminé"
                      : appointment.status === "cancelled"
                        ? "Annulé"
                        : "En attente"}
                </Badge>
                {appointment.cost > 0 && (
                  <Badge className="bg-green-100 text-green-800">
                    <Euro className="h-3 w-3 mr-1" />
                    {appointment.cost}€
                  </Badge>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-1">{appointment.consultationType}</p>
            {appointment.notes && <p className="text-xs text-gray-500 mt-1 italic">{appointment.notes}</p>}

            {/* Menu contextuel */}
            {showMenu && (
              <div className="flex gap-2 mt-3 p-3 bg-white rounded-lg border shadow-lg animate-in slide-in-from-top-2 relative">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleEditAppointment(appointment)
                    setShowMenu(false)
                  }}
                  className="h-8 px-3 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    setAppointmentToDelete(appointment.id)
                    setIsDeleteDialogOpen(true)
                    setShowMenu(false)
                  }}
                  className="h-8 px-3 text-xs bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Supprimer
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowMenu(false)
                  }}
                  className="h-8 px-2 text-xs ml-auto"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Agenda Intelligent Pro</h1>
          <p className="text-gray-600">
            Mode {workMode === "work" ? "Travail 🚀" : workMode === "silent" ? "Silencieux 🔇" : "Normal 🔔"} • Gestion
            avancée des rendez-vous
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode("day")}
              className={viewMode === "day" ? "bg-blue-50" : ""}
            >
              Jour
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode("week")}
              className={viewMode === "week" ? "bg-blue-50" : ""}
            >
              Semaine
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode("month")}
              className={viewMode === "month" ? "bg-blue-50" : ""}
            >
              Mois
            </Button>
          </div>
          <Button
            onClick={() => onNavigate && onNavigate("mrpodo")}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau RDV avec MrPodo
          </Button>
        </div>
      </div>

      {/* Statistiques du jour avec mode travail */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">RDV Confirmés</p>
                <p className="text-2xl font-bold text-green-600">
                  {appointments.filter((a) => a.status === "confirmed").length}
                </p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Terminés</p>
                <p className="text-2xl font-bold text-blue-600">{todayStats.completed}</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Restants</p>
                <p className="text-2xl font-bold text-orange-600">{todayStats.remaining}</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">CA Aujourd'hui</p>
                <p className="text-2xl font-bold text-purple-600">{todayStats.revenue}€</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Euro className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-0 bg-gradient-to-r ${
            workMode === "work"
              ? "from-orange-500 to-red-500"
              : workMode === "silent"
                ? "from-gray-500 to-slate-500"
                : "from-blue-500 to-purple-500"
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Temps Travail</p>
                <p className="text-lg font-bold text-white">{formatWorkTime(workTimer)}</p>
              </div>
              <div className="h-8 w-8 bg-white/20 rounded-full flex items-center justify-center">
                <Timer className="h-4 w-4 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {selectedDate.toLocaleDateString("fr-FR", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </CardTitle>
            <CardDescription>Vue journalière - {appointments.length} rendez-vous</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateDate("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate("today")}>
              Aujourd'hui
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {appointments.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun rendez-vous ce jour</h3>
              <p className="text-gray-500 mb-6">Votre agenda est libre pour cette journée</p>
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => onNavigate && onNavigate("mrpodo")}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Planifier un RDV
                </Button>
                <Button
                  onClick={createTestAppointments}
                  variant="outline"
                  className="bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100"
                >
                  🚀 Créer RDV de test
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4">
              {/* Colonne des heures */}
              <div className="col-span-2 space-y-4">
                {timeSlots.map((time) => (
                  <div key={time} className="h-16 flex items-center justify-end pr-4 text-sm text-gray-500 border-r">
                    {time}
                  </div>
                ))}
              </div>

              {/* Colonne des rendez-vous */}
              <div className="col-span-10 relative">
                {timeSlots.map((time, index) => (
                  <div key={time} className="h-16 border-b border-gray-100 relative">
                    {appointments
                      .filter((apt) => apt.time === time)
                      .map((appointment) => (
                        <AppointmentCard key={appointment.id} appointment={appointment} />
                      ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog d'édition */}
      {editingAppointment && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Modifier le rendez-vous</DialogTitle>
              <DialogDescription>Modifiez les détails du rendez-vous</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={editingAppointment.date}
                    onChange={(e) => setEditingAppointment({ ...editingAppointment, date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Heure</Label>
                  <Input
                    type="time"
                    value={editingAppointment.time}
                    onChange={(e) => setEditingAppointment({ ...editingAppointment, time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Durée (minutes)</Label>
                  <Select
                    value={editingAppointment.duration.toString()}
                    onValueChange={(value) =>
                      setEditingAppointment({ ...editingAppointment, duration: Number.parseInt(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">60 minutes</SelectItem>
                      <SelectItem value="90">90 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Statut</Label>
                  <Select
                    value={editingAppointment.status}
                    onValueChange={(value: any) => setEditingAppointment({ ...editingAppointment, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="confirmed">Confirmé</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="cancelled">Annulé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Coût (€)</Label>
                  <Input
                    type="number"
                    value={editingAppointment.cost}
                    onChange={(e) =>
                      setEditingAppointment({ ...editingAppointment, cost: Number.parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <Label>Type de consultation</Label>
                  <Select
                    value={editingAppointment.consultationType}
                    onValueChange={(value) => setEditingAppointment({ ...editingAppointment, consultationType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pedicurie">Pédicurie (AMK)</SelectItem>
                      <SelectItem value="podologie">Podologie (AMK)</SelectItem>
                      <SelectItem value="bilan">Bilan podologique (AMK)</SelectItem>
                      <SelectItem value="orthese">Orthèse plantaire (AMK)</SelectItem>
                      <SelectItem value="suivi">Suivi diabétique (AMK)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Notes</Label>
                <Textarea
                  value={editingAppointment.notes}
                  onChange={(e) => setEditingAppointment({ ...editingAppointment, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleSaveAppointment} className="bg-green-500 hover:bg-green-600">
                <Save className="h-4 w-4 mr-2" />
                Sauvegarder
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog de suppression */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAppointmentToDelete(null)}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => appointmentToDelete && handleDeleteAppointment(appointmentToDelete)}
              className="bg-red-500 hover:bg-red-600"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
