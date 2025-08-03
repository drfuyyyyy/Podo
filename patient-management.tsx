"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Users,
  Search,
  Filter,
  Bot,
  Sparkles,
  Database,
  Edit,
  Trash2,
  Save,
  Phone,
  Mail,
  Calendar,
  User,
} from "lucide-react"
import { storage, type Patient } from "@/lib/storage"

interface PatientManagementProps {
  onNavigate?: (view: string) => void
}

export default function PatientManagement({ onNavigate }: PatientManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  // Charger les patients au montage du composant
  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = () => {
    try {
      setLoading(true)
      const data = storage.getData()
      // Vérifier que les patients ont toutes les propriétés requises
      const validPatients = data.patients.filter(
        (patient) =>
          patient &&
          typeof patient.firstName === "string" &&
          typeof patient.lastName === "string" &&
          patient.firstName.length > 0 &&
          patient.lastName.length > 0,
      )
      setPatients(validPatients)
    } catch (error) {
      console.error("Erreur lors du chargement des patients:", error)
      setPatients([])
    } finally {
      setLoading(false)
    }
  }

  const filteredPatients = patients.filter((patient) => {
    if (!patient) return false

    const firstName = patient.firstName || ""
    const lastName = patient.lastName || ""
    const email = patient.email || ""
    const phone = patient.phone || ""

    return (
      firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const handleIconClick = (iconName: string) => {
    const notification = document.createElement("div")
    notification.className =
      "fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
    notification.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <span class="font-medium">${iconName} activé !</span>
      </div>
    `
    document.body.appendChild(notification)

    setTimeout(() => {
      notification.remove()
    }, 3000)
  }

  const handleEditPatient = (patient: Patient) => {
    if (!patient) return
    setEditingPatient({ ...patient })
    setIsEditDialogOpen(true)
  }

  const handleSavePatient = () => {
    if (!editingPatient || !editingPatient.id) return

    try {
      const updatedPatient = storage.updatePatient(editingPatient.id, editingPatient)
      if (updatedPatient) {
        loadPatients()
        setIsEditDialogOpen(false)
        setEditingPatient(null)

        // Notification de succès
        const notification = document.createElement("div")
        notification.className =
          "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
        notification.innerHTML = `
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="font-medium">Patient modifié avec succès !</span>
          </div>
        `
        document.body.appendChild(notification)

        setTimeout(() => {
          notification.remove()
        }, 3000)
      }
    } catch (error) {
      console.error("Erreur lors de la modification du patient:", error)
    }
  }

  const handleDeletePatient = (patientId: string) => {
    if (!patientId) return

    try {
      const success = storage.deletePatient(patientId)
      if (success) {
        loadPatients()
        setSelectedPatient(null)

        // Notification de succès
        const notification = document.createElement("div")
        notification.className =
          "fixed top-4 right-4 bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
        notification.innerHTML = `
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="font-medium">Patient supprimé avec succès !</span>
          </div>
        `
        document.body.appendChild(notification)

        setTimeout(() => {
          notification.remove()
        }, 3000)
      }
    } catch (error) {
      console.error("Erreur lors de la suppression du patient:", error)
    }
  }

  const getPatientInitials = (patient: Patient): string => {
    if (!patient) return "??"

    const firstName = patient.firstName || ""
    const lastName = patient.lastName || ""

    const firstInitial = firstName.length > 0 ? firstName[0].toUpperCase() : "?"
    const lastInitial = lastName.length > 0 ? lastName[0].toUpperCase() : "?"

    return firstInitial + lastInitial
  }

  const getPatientFullName = (patient: Patient): string => {
    if (!patient) return "Patient inconnu"

    const firstName = patient.firstName || ""
    const lastName = patient.lastName || ""

    return `${firstName} ${lastName}`.trim() || "Patient sans nom"
  }

  const PatientCard = ({ patient }: { patient: Patient }) => {
    if (!patient) return null

    return (
      <Card
        className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-r from-white to-slate-50 hover:from-blue-50 hover:to-purple-50 transform hover:-translate-y-2 cursor-pointer overflow-hidden"
        onClick={() => setSelectedPatient(patient)}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-300"></div>
                <Avatar className="relative ring-2 ring-white shadow-lg">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold">
                    {getPatientInitials(patient)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-900 transition-colors">
                  {getPatientFullName(patient)}
                </h3>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {patient.email || "Pas d'email"}
                </p>
                <p className="text-sm text-slate-600 flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {patient.phone || "Pas de téléphone"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg">Actif</Badge>
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString("fr-FR") : "Date inconnue"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="text-xs bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 text-blue-700"
            >
              {patient.medicalHistory || "Historique non spécifié"}
            </Badge>
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation()
                handleEditPatient(patient)
              }}
              className="bg-transparent hover:bg-blue-50"
            >
              <Edit className="h-3 w-3 mr-1" />
              Modifier
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => e.stopPropagation()}
                  className="bg-transparent hover:bg-red-50 text-red-600 border-red-200"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                  <AlertDialogDescription>
                    Êtes-vous sûr de vouloir supprimer le patient {getPatientFullName(patient)} ? Cette action est
                    irréversible.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDeletePatient(patient.id)}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-purple-900 bg-clip-text text-transparent">
            Gestion des Patients
          </h1>
          <p className="text-xl text-gray-600 mt-2">
            {patients.length} patient(s) • Données sauvegardées automatiquement
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2">
            <Database className="h-4 w-4 mr-2" />
            {patients.length} Patients
          </Badge>
          <Button
            onClick={() => onNavigate && onNavigate("mrpodo")}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <Bot className="h-4 w-4 mr-2" />
            Créer avec MrPodo
          </Button>
        </div>
      </div>

      {/* Barre de recherche */}
      <Card className="border-0 bg-gradient-to-r from-white to-slate-50 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Rechercher par nom, email, téléphone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 text-lg border-0 bg-slate-50 focus:bg-white transition-all duration-300"
              />
            </div>
            <Button
              variant="outline"
              className="h-12 px-6 bg-transparent hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300"
              onClick={() => handleIconClick("Filtres Avancés")}
            >
              <Filter className="h-5 w-5 mr-2" />
              Filtres
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Liste des patients ou état vide */}
      {patients.length === 0 ? (
        <Card className="border-0 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 shadow-xl">
          <CardContent className="text-center py-16">
            <div className="relative mb-8">
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-25 animate-pulse"></div>
              <div className="relative p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full inline-block">
                <Users className="h-16 w-16 text-white" />
              </div>
            </div>

            <h3 className="text-3xl font-bold text-purple-900 mb-4">🚀 Créez votre premier patient !</h3>
            <p className="text-xl text-purple-700 mb-8 max-w-2xl mx-auto leading-relaxed">
              Utilisez MrPodo pour créer facilement vos dossiers patients. L'IA collecte toutes les informations et les
              sauvegarde automatiquement avec synchronisation multi-appareils.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-xl px-12 py-6 h-auto shadow-2xl hover:shadow-3xl transition-all duration-300"
                onClick={() => onNavigate && onNavigate("mrpodo")}
              >
                <Bot className="h-6 w-6 mr-3" />
                Créer avec MrPodo
                <Sparkles className="h-5 w-5 ml-2 animate-pulse" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredPatients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))}

          {filteredPatients.length === 0 && searchTerm && (
            <Card className="text-center py-8">
              <CardContent>
                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun patient trouvé</h3>
                <p className="text-gray-600">Aucun patient ne correspond à votre recherche "{searchTerm}"</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Dialog de détail patient */}
      {selectedPatient && (
        <Dialog open={!!selectedPatient} onOpenChange={() => setSelectedPatient(null)}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                    {getPatientInitials(selectedPatient)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-bold">{getPatientFullName(selectedPatient)}</h2>
                  <p className="text-gray-600">Dossier Patient</p>
                </div>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-semibold">Informations personnelles</Label>
                  <div className="space-y-2 mt-2">
                    <p>
                      <User className="h-4 w-4 inline mr-2" />
                      {getPatientFullName(selectedPatient)}
                    </p>
                    <p>
                      <Calendar className="h-4 w-4 inline mr-2" />
                      Né(e) le{" "}
                      {selectedPatient.dateOfBirth
                        ? new Date(selectedPatient.dateOfBirth).toLocaleDateString("fr-FR")
                        : "Date inconnue"}
                    </p>
                    <p>
                      <Phone className="h-4 w-4 inline mr-2" />
                      {selectedPatient.phone || "Pas de téléphone"}
                    </p>
                    <p>
                      <Mail className="h-4 w-4 inline mr-2" />
                      {selectedPatient.email || "Pas d'email"}
                    </p>
                  </div>
                </div>
                <div>
                  <Label className="font-semibold">Adresse</Label>
                  <div className="space-y-1 mt-2 text-sm">
                    <p>{selectedPatient.address || "Adresse non renseignée"}</p>
                  </div>
                </div>
              </div>

              <div>
                <Label className="font-semibold">Informations médicales</Label>
                <div className="space-y-2 mt-2 text-sm">
                  <p>
                    <strong>Antécédents:</strong> {selectedPatient.medicalHistory || "Aucun"}
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                Fermer
              </Button>
              <Button
                onClick={() => {
                  handleEditPatient(selectedPatient)
                  setSelectedPatient(null)
                }}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                    <AlertDialogDescription>
                      Êtes-vous sûr de vouloir supprimer ce patient ? Cette action est irréversible.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDeletePatient(selectedPatient.id)}
                      className="bg-red-500 hover:bg-red-600"
                    >
                      Supprimer
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog d'édition */}
      {editingPatient && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier le patient</DialogTitle>
              <DialogDescription>Modifiez les informations du patient</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Prénom</Label>
                  <Input
                    value={editingPatient.firstName || ""}
                    onChange={(e) => setEditingPatient({ ...editingPatient, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Nom</Label>
                  <Input
                    value={editingPatient.lastName || ""}
                    onChange={(e) => setEditingPatient({ ...editingPatient, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Téléphone</Label>
                  <Input
                    value={editingPatient.phone || ""}
                    onChange={(e) => setEditingPatient({ ...editingPatient, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    value={editingPatient.email || ""}
                    onChange={(e) => setEditingPatient({ ...editingPatient, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Adresse</Label>
                <Input
                  value={editingPatient.address || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, address: e.target.value })}
                />
              </div>

              <div>
                <Label>Antécédents médicaux</Label>
                <Textarea
                  value={editingPatient.medicalHistory || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, medicalHistory: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleSavePatient} className="bg-green-500 hover:bg-green-600">
                <Save className="h-4 w-4 mr-2" />
                Sauvegarder
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
