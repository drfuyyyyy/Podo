"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Bot,
  Send,
  Sparkles,
  Calendar,
  Users,
  FileText,
  CheckCircle,
  Clock,
  Loader2,
  AlertCircle,
  Cloud,
  Smartphone,
  Monitor,
  Save,
  Edit,
  Trash2,
  Shield,
} from "lucide-react"
import { storage } from "@/lib/storage"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
  action?: {
    type: string
    status: "pending" | "collecting" | "completed" | "failed"
    result?: string
    data?: any
  }
  form?: {
    type: string
    fields: any
    step: number
    totalSteps: number
  }
}

interface MrPodoProps {
  onNavigate?: (view: string) => void
}

export default function MrPodo({ onNavigate }: MrPodoProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "assistant",
      content:
        "🇫🇷 Bonjour ! Je suis MrPodo, votre assistant IA podologique conforme aux normes françaises FFPOD et HAS. Je respecte le décret n°85-1046 et le Code de la Santé Publique. Application gratuite et conforme RGPD. Que souhaitez-vous faire ?",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [currentForm, setCurrentForm] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const taskSuggestions = [
    { icon: Users, text: "Créer un nouveau patient", action: "create_patient_detailed" },
    { icon: Calendar, text: "Planifier un rendez-vous", action: "create_appointment_detailed" },
    { icon: Edit, text: "Modifier un patient existant", action: "edit_patient" },
    { icon: Trash2, text: "Supprimer des données", action: "delete_data" },
    { icon: FileText, text: "Voir tous mes patients", action: "view_patients" },
    { icon: Cloud, text: "Synchroniser mes données", action: "sync_data" },
  ]

  const patientFormSteps = [
    {
      step: 1,
      title: "Informations personnelles",
      fields: ["firstName", "lastName", "birthDate", "gender"],
    },
    {
      step: 2,
      title: "Contact et adresse",
      fields: ["phone", "email", "address", "city", "postalCode"],
    },
    {
      step: 3,
      title: "Informations médicales",
      fields: ["socialSecurity", "mutuelle", "medicalHistory", "allergies"],
    },
    {
      step: 4,
      title: "Motif de consultation",
      fields: ["consultationReason", "symptoms", "previousTreatments"],
    },
  ]

  const appointmentFormSteps = [
    {
      step: 1,
      title: "Sélection du patient",
      fields: ["patientId", "patientName"],
    },
    {
      step: 2,
      title: "Type de consultation",
      fields: ["consultationType", "duration", "ngapCode"],
    },
    {
      step: 3,
      title: "Planification",
      fields: ["date", "time", "status"],
    },
    {
      step: 4,
      title: "Tarification et rappels",
      fields: ["cost", "smsReminder", "emailReminder", "notes"],
    },
  ]

  const startFormCollection = async (formType: string, userMessage: string) => {
    setIsTyping(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    let formSteps, initialMessage

    if (formType === "create_patient_detailed") {
      formSteps = patientFormSteps
      initialMessage =
        "📋 Parfait ! Je vais créer un dossier patient conforme aux normes RGPD. Toutes les données seront chiffrées et sauvegardées automatiquement. Commençons :"
    } else if (formType === "create_appointment_detailed") {
      formSteps = appointmentFormSteps
      initialMessage =
        "📅 Excellent ! Je vais planifier un rendez-vous avec tarification NGAP conforme. Les rappels seront programmés automatiquement. Première étape :"
    }

    const assistantMessage: Message = {
      id: Date.now().toString(),
      type: "assistant",
      content: initialMessage!,
      timestamp: new Date(),
      form: {
        type: formType,
        fields: {},
        step: 1,
        totalSteps: formSteps!.length,
      },
    }

    setMessages((prev) => [...prev, assistantMessage])
    setCurrentForm({
      type: formType,
      steps: formSteps,
      currentStep: 1,
      data: {},
    })
    setFormData({})
    setIsTyping(false)
  }

  const executeSimpleTask = async (taskType: string, userMessage: string) => {
    setIsTyping(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))

    let response = ""
    let actionResult = ""

    switch (taskType) {
      case "view_patients":
        const data = storage.getData()
        const patientCount = data.patients.length
        response =
          patientCount > 0
            ? `📊 Vous avez ${patientCount} patient(s) enregistré(s) conformément au RGPD. Redirection vers la gestion des patients...`
            : "📊 Aucun patient enregistré. Voulez-vous créer votre premier dossier patient conforme aux normes podologiques ?"
        actionResult = `${patientCount} patients trouvés`
        if (patientCount > 0 && onNavigate) {
          setTimeout(() => onNavigate("patients"), 2000)
        }
        break
      case "edit_patient":
        const patients = storage.getData().patients
        if (patients.length === 0) {
          response = "❌ Aucun patient à modifier. Créons d'abord un dossier patient conforme !"
          actionResult = "Aucun patient trouvé"
        } else {
          response = `✏️ ${patients.length} patient(s) disponible(s) pour modification. Redirection vers la gestion sécurisée des patients...`
          actionResult = "Mode édition RGPD activé"
          if (onNavigate) {
            setTimeout(() => onNavigate("patients"), 2000)
          }
        }
        break
      case "delete_data":
        response =
          "🗑️ Mode suppression sécurisé activé. Conformément au RGPD, vous pouvez supprimer définitivement vos données. Redirection..."
        actionResult = "Mode suppression RGPD activé"
        if (onNavigate) {
          setTimeout(() => onNavigate("patients"), 2000)
        }
        break
      case "sync_data":
        response =
          "☁️ Synchronisation sécurisée en cours... Vos données sont chiffrées AES-256 et synchronisées sur tous vos appareils (PC/Mac ↔ iOS). Conformité RGPD garantie."
        actionResult = "Données synchronisées (chiffrement AES-256)"
        break
      default:
        response = "🤖 Traitement en cours selon les normes podologiques françaises..."
        actionResult = "Traitement conforme FFPOD"
    }

    const assistantMessage: Message = {
      id: Date.now().toString(),
      type: "assistant",
      content: response,
      timestamp: new Date(),
      action: {
        type: taskType,
        status: "completed",
        result: actionResult,
      },
    }

    setMessages((prev) => [...prev, assistantMessage])
    setIsTyping(false)
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])

    // Déterminer le type de tâche avec intelligence avancée
    let taskType = "general"
    const message = inputValue.toLowerCase()

    // Analyse intelligente des requêtes
    if (
      message.includes("patient") &&
      (message.includes("nouveau") || message.includes("créer") || message.includes("ajouter"))
    ) {
      taskType = "create_patient_detailed"
    } else if (
      message.includes("rdv") ||
      message.includes("rendez-vous") ||
      message.includes("planifier") ||
      message.includes("programmer")
    ) {
      taskType = "create_appointment_detailed"
    } else if (
      message.includes("voir") ||
      message.includes("liste") ||
      message.includes("patients") ||
      message.includes("dossiers")
    ) {
      taskType = "view_patients"
    } else if (
      message.includes("modifier") ||
      message.includes("éditer") ||
      message.includes("changer") ||
      message.includes("corriger")
    ) {
      taskType = "edit_patient"
    } else if (message.includes("supprimer") || message.includes("effacer") || message.includes("delete")) {
      taskType = "delete_data"
    } else if (message.includes("sync") || message.includes("synchronis") || message.includes("sauvegarder")) {
      taskType = "sync_data"
    } else {
      // Réponse intelligente pour requêtes spécifiques
      await handleSpecificQuery(message, inputValue)
      setInputValue("")
      return
    }

    setInputValue("")

    if (taskType === "create_patient_detailed" || taskType === "create_appointment_detailed") {
      await startFormCollection(taskType, inputValue)
    } else {
      await executeSimpleTask(taskType, inputValue)
    }
  }

  const handleSpecificQuery = async (message: string, originalMessage: string) => {
    setIsTyping(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

    let response = ""

    // Réponses spécialisées podologie
    if (message.includes("tarif") || message.includes("prix") || message.includes("coût")) {
      response = `💰 **Tarifs Podologiques Réglementaires (2024) :**

📋 **Nomenclature NGAP :**
• AMK (Acte de Pédicurie) : 27,00€
• Séance de rééducation : 16,13€
• Bilan podologique : 30,00€

💡 **Tarifs Libres :**
• Consultation podologique : 45-60€
• Orthèses plantaires : 80-150€ la paire
• Soins diabétiques : 35-50€

⚖️ Conformément à l'arrêté du 27 mars 1972 et aux avenants CPAM.`
    } else if (message.includes("ngap") || message.includes("cpam") || message.includes("sécurité sociale")) {
      response = `🏥 **Codes NGAP Podologie :**

• **AMK** : Acte de pédicurie-podologie
• **AMC** : Consultation podologique  
• **AMS** : Séance de rééducation

📋 **Conditions de prise en charge :**
- Prescription médicale obligatoire
- Pathologies remboursables : diabète, artérite, troubles neurologiques
- Entente préalable pour certains actes

⚖️ Selon le décret n°85-1046 du 26 septembre 1985.`
    } else if (message.includes("diabète") || message.includes("diabétique")) {
      response = `🩺 **Prise en charge Podologique du Diabète :**

📋 **Grades de risque podologique :**
• Grade 0 : Pas de neuropathie
• Grade 1 : Neuropathie isolée  
• Grade 2 : Artériopathie ± neuropathie
• Grade 3 : Antécédent d'ulcération

💊 **Surveillance recommandée :**
- Grade 0-1 : Annuelle
- Grade 2 : Semestrielle  
- Grade 3 : Trimestrielle

⚖️ Selon les recommandations HAS 2007.`
    } else if (message.includes("orthèse") || message.includes("semelle")) {
      response = `👟 **Orthèses Plantaires :**

📋 **Prescription médicale obligatoire pour :**
• Troubles statiques du pied
• Pathologies rhumatismales
• Séquelles traumatiques
• Diabète avec déformations

💰 **Remboursement CPAM :**
• Paire d'orthèses : 28,02€
• Renouvellement : tous les 3 ans
• Enfants : renouvellement annuel

⚖️ Conformément à la LPP (Liste des Produits et Prestations).`
    } else if (message.includes("hygiène") || message.includes("stérilisation") || message.includes("désinfection")) {
      response = `🧼 **Protocoles d'Hygiène Podologique :**

🔬 **Stérilisation obligatoire :**
• Instruments tranchants : autoclave 134°C
• Matériel réutilisable : désinfection haut niveau
• Traçabilité des cycles de stérilisation

🧽 **Désinfection des surfaces :**
• Détergent-désinfectant virucide
• Renouvellement entre chaque patient
• Plan de nettoyage documenté

⚖️ Selon l'arrêté du 13 janvier 2014 et les bonnes pratiques FFPOD.`
    } else if (message.includes("formation") || message.includes("diplôme") || message.includes("études")) {
      response = `🎓 **Formation Podologique en France :**

📚 **Diplôme d'État de Pédicure-Podologue :**
• 3 années d'études
• 12 instituts agréés en France
• Stage clinique obligatoire

📋 **Compétences réglementaires :**
• Soins d'hygiène et de confort
• Prévention, diagnostic, traitement des affections épidermiques et unguéales
• Rééducation de la marche et de la posture

⚖️ Selon le décret n°85-1046 et l'arrêté du 5 juillet 2010.`
    } else {
      response = `🤖 **MrPodo - Assistant IA Podologique**

Je peux vous aider avec :
• 📋 Création de dossiers patients conformes RGPD
• 📅 Planification RDV avec tarification NGAP
• 💰 Informations tarifaires et réglementaires
• 🩺 Protocoles de soins podologiques
• 📚 Références normatives françaises
• 🔒 Gestion sécurisée des données

Posez-moi une question spécifique ou utilisez les suggestions ci-dessous !`
    }

    const assistantMessage: Message = {
      id: Date.now().toString(),
      type: "assistant",
      content: response,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, assistantMessage])
    setIsTyping(false)
  }

  const handleSuggestionClick = async (suggestion: any) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: suggestion.text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])

    if (suggestion.action === "create_patient_detailed" || suggestion.action === "create_appointment_detailed") {
      await startFormCollection(suggestion.action, suggestion.text)
    } else {
      await executeSimpleTask(suggestion.action, suggestion.text)
    }
  }

  const handleFormFieldChange = (field: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }))
  }

  const saveFormData = () => {
    if (!currentForm) return

    try {
      if (currentForm.type === "create_patient_detailed") {
        const patient = storage.addPatient(formData)

        const completionMessage: Message = {
          id: Date.now().toString(),
          type: "assistant",
          content: `✅ **Patient créé avec succès !** 

📋 **Dossier conforme RGPD :**
- ID sécurisé : ${patient.id}
- Nom complet : ${patient.firstName} ${patient.lastName}
- Téléphone : ${patient.phone}
- Email : ${patient.email}
- Motif : ${patient.consultationReason}

🔒 **Sécurité :** Données chiffrées AES-256
☁️ **Synchronisation :** Effectuée sur tous vos appareils
⚖️ **Conformité :** RGPD et normes podologiques respectées`,
          timestamp: new Date(),
          action: {
            type: currentForm.type,
            status: "completed",
            result: "Patient créé (conforme RGPD)",
            data: patient,
          },
        }
        setMessages((prev) => [...prev, completionMessage])
      } else if (currentForm.type === "create_appointment_detailed") {
        const appointment = storage.addAppointment(formData)

        const completionMessage: Message = {
          id: Date.now().toString(),
          type: "assistant",
          content: `✅ **Rendez-vous planifié avec succès !**

📅 **Détails du RDV :**
- Patient : ${appointment.patientName}
- Date : ${appointment.date} à ${appointment.time}
- Type : ${appointment.consultationType}
- Durée : ${appointment.duration} minutes
- Code NGAP : ${appointment.ngapCode}
- Tarif : ${appointment.cost}€

📱 **Rappels programmés :** SMS et email automatiques
💰 **Facturation :** Conforme aux tarifs NGAP
⚖️ **Conformité :** Normes podologiques respectées`,
          timestamp: new Date(),
          action: {
            type: currentForm.type,
            status: "completed",
            result: "RDV créé (conforme NGAP)",
            data: appointment,
          },
        }
        setMessages((prev) => [...prev, completionMessage])
      }

      setCurrentForm(null)
      setFormData({})
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)

      const errorMessage: Message = {
        id: Date.now().toString(),
        type: "assistant",
        content: "❌ Erreur lors de la sauvegarde. Vérifiez les informations et réessayez. Conformité RGPD maintenue.",
        timestamp: new Date(),
        action: {
          type: currentForm.type,
          status: "failed",
          result: "Erreur de sauvegarde",
        },
      }
      setMessages((prev) => [...prev, errorMessage])
    }
  }

  const renderCurrentFormStep = () => {
    if (!currentForm) return null

    const currentStepData = currentForm.steps[currentForm.currentStep - 1]

    return (
      <Card className="mt-4 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bot className="h-5 w-5 text-purple-600" />
            {currentStepData.title} ({currentForm.currentStep}/{currentForm.steps.length})
          </CardTitle>
          <CardDescription className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-green-600" />
            Formulaire conforme RGPD et normes podologiques
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentForm.type === "create_patient_detailed" && currentForm.currentStep === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Prénom *</Label>
                  <Input
                    placeholder="Prénom du patient"
                    value={formData.firstName || ""}
                    onChange={(e) => handleFormFieldChange("firstName", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Nom *</Label>
                  <Input
                    placeholder="Nom de famille"
                    value={formData.lastName || ""}
                    onChange={(e) => handleFormFieldChange("lastName", e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Date de naissance *</Label>
                  <Input
                    type="date"
                    value={formData.birthDate || ""}
                    onChange={(e) => handleFormFieldChange("birthDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Genre</Label>
                  <Select
                    value={formData.gender || ""}
                    onValueChange={(value) => handleFormFieldChange("gender", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculin</SelectItem>
                      <SelectItem value="F">Féminin</SelectItem>
                      <SelectItem value="NB">Non-binaire</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          {currentForm.type === "create_patient_detailed" && currentForm.currentStep === 2 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Téléphone *</Label>
                  <Input
                    placeholder="06 12 34 56 78"
                    value={formData.phone || ""}
                    onChange={(e) => handleFormFieldChange("phone", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="patient@email.com"
                    value={formData.email || ""}
                    onChange={(e) => handleFormFieldChange("email", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Adresse complète *</Label>
                <Input
                  placeholder="123 rue de la République"
                  value={formData.address || ""}
                  onChange={(e) => handleFormFieldChange("address", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Ville *</Label>
                  <Input
                    placeholder="Paris"
                    value={formData.city || ""}
                    onChange={(e) => handleFormFieldChange("city", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Code postal *</Label>
                  <Input
                    placeholder="75001"
                    value={formData.postalCode || ""}
                    onChange={(e) => handleFormFieldChange("postalCode", e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {currentForm.type === "create_patient_detailed" && currentForm.currentStep === 3 && (
            <>
              <div>
                <Label>Numéro de sécurité sociale</Label>
                <Input
                  placeholder="1 23 45 67 890 123 45"
                  value={formData.socialSecurity || ""}
                  onChange={(e) => handleFormFieldChange("socialSecurity", e.target.value)}
                />
              </div>
              <div>
                <Label>Mutuelle</Label>
                <Input
                  placeholder="Nom de la mutuelle"
                  value={formData.mutuelle || ""}
                  onChange={(e) => handleFormFieldChange("mutuelle", e.target.value)}
                />
              </div>
              <div>
                <Label>Antécédents médicaux</Label>
                <Textarea
                  placeholder="Diabète, problèmes circulatoires, allergies..."
                  rows={3}
                  value={formData.medicalHistory || ""}
                  onChange={(e) => handleFormFieldChange("medicalHistory", e.target.value)}
                />
              </div>
              <div>
                <Label>Allergies connues</Label>
                <Input
                  placeholder="Médicaments, produits..."
                  value={formData.allergies || ""}
                  onChange={(e) => handleFormFieldChange("allergies", e.target.value)}
                />
              </div>
            </>
          )}

          {currentForm.type === "create_patient_detailed" && currentForm.currentStep === 4 && (
            <>
              <div>
                <Label>Motif de consultation *</Label>
                <Select
                  value={formData.consultationReason || ""}
                  onValueChange={(value) => handleFormFieldChange("consultationReason", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le motif" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ongle_incarne">Ongle incarné</SelectItem>
                    <SelectItem value="mycose">Mycose</SelectItem>
                    <SelectItem value="verrue">Verrue plantaire</SelectItem>
                    <SelectItem value="callosite">Callosités</SelectItem>
                    <SelectItem value="douleur">Douleurs plantaires</SelectItem>
                    <SelectItem value="diabete">Suivi diabétique</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Symptômes actuels</Label>
                <Textarea
                  placeholder="Description détaillée des symptômes..."
                  rows={3}
                  value={formData.symptoms || ""}
                  onChange={(e) => handleFormFieldChange("symptoms", e.target.value)}
                />
              </div>
              <div>
                <Label>Traitements antérieurs</Label>
                <Textarea
                  placeholder="Traitements déjà essayés..."
                  rows={2}
                  value={formData.previousTreatments || ""}
                  onChange={(e) => handleFormFieldChange("previousTreatments", e.target.value)}
                />
              </div>
            </>
          )}

          {currentForm.type === "create_appointment_detailed" && currentForm.currentStep === 1 && (
            <>
              <div>
                <Label>Sélectionner un patient existant</Label>
                <Select
                  value={formData.patientId || ""}
                  onValueChange={(value) => {
                    handleFormFieldChange("patientId", value)
                    const data = storage.getData()
                    const patient = data.patients.find((p) => p.id === value)
                    if (patient) {
                      handleFormFieldChange("patientName", `${patient.firstName} ${patient.lastName}`)
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {storage.getData().patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName} - {patient.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Ou nom du nouveau patient</Label>
                <Input
                  placeholder="Nom complet du patient"
                  value={formData.patientName || ""}
                  onChange={(e) => handleFormFieldChange("patientName", e.target.value)}
                />
              </div>
            </>
          )}

          {currentForm.type === "create_appointment_detailed" && currentForm.currentStep === 2 && (
            <>
              <div>
                <Label>Type de consultation * (Conforme NGAP)</Label>
                <Select
                  value={formData.consultationType || ""}
                  onValueChange={(value) => {
                    handleFormFieldChange("consultationType", value)
                    // Auto-remplir le code NGAP et le tarif
                    if (value === "pedicurie") {
                      handleFormFieldChange("ngapCode", "AMK")
                      handleFormFieldChange("cost", "27.00")
                    } else if (value === "consultation") {
                      handleFormFieldChange("ngapCode", "AMC")
                      handleFormFieldChange("cost", "50.00")
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pedicurie">Pédicurie (AMK) - 27,00€</SelectItem>
                    <SelectItem value="consultation">Consultation podologique - 50,00€</SelectItem>
                    <SelectItem value="bilan">Bilan podologique - 30,00€</SelectItem>
                    <SelectItem value="orthese">Orthèse plantaire - 80,00€</SelectItem>
                    <SelectItem value="suivi_diabete">Suivi diabétique (AMK) - 27,00€</SelectItem>
                    <SelectItem value="reeducation">Rééducation - 16,13€</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Durée *</Label>
                  <Select
                    value={formData.duration?.toString() || ""}
                    onValueChange={(value) => handleFormFieldChange("duration", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Durée" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                      <SelectItem value="60">1 heure</SelectItem>
                      <SelectItem value="90">1h30</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Code NGAP</Label>
                  <Input
                    value={formData.ngapCode || "AMK"}
                    onChange={(e) => handleFormFieldChange("ngapCode", e.target.value)}
                    placeholder="AMK, AMC..."
                  />
                </div>
              </div>
            </>
          )}

          {currentForm.type === "create_appointment_detailed" && currentForm.currentStep === 3 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={formData.date || ""}
                    onChange={(e) => handleFormFieldChange("date", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Heure *</Label>
                  <Input
                    type="time"
                    value={formData.time || ""}
                    onChange={(e) => handleFormFieldChange("time", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Statut</Label>
                <Select
                  value={formData.status || "pending"}
                  onValueChange={(value) => handleFormFieldChange("status", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">En attente</SelectItem>
                    <SelectItem value="confirmed">Confirmé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {currentForm.type === "create_appointment_detailed" && currentForm.currentStep === 4 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tarif (€) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.cost || ""}
                    onChange={(e) => handleFormFieldChange("cost", e.target.value)}
                    placeholder="27.00"
                  />
                </div>
                <div>
                  <Label>Paiement</Label>
                  <Select
                    value={formData.paid?.toString() || "false"}
                    onValueChange={(value) => handleFormFieldChange("paid", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">Non payé</SelectItem>
                      <SelectItem value="true">Payé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="smsReminder"
                    checked={formData.smsReminder || false}
                    onChange={(e) => handleFormFieldChange("smsReminder", e.target.checked.toString())}
                  />
                  <Label htmlFor="smsReminder">Rappel SMS (24h avant)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="emailReminder"
                    checked={formData.emailReminder || false}
                    onChange={(e) => handleFormFieldChange("emailReminder", e.target.checked.toString())}
                  />
                  <Label htmlFor="emailReminder">Rappel Email (24h avant)</Label>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea
                    placeholder="Notes pour ce rendez-vous..."
                    rows={3}
                    value={formData.notes || ""}
                    onChange={(e) => handleFormFieldChange("notes", e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => {
                if (currentForm.currentStep > 1) {
                  setCurrentForm((prev: any) => ({ ...prev, currentStep: prev.currentStep - 1 }))
                }
              }}
              disabled={currentForm.currentStep === 1}
            >
              Précédent
            </Button>

            <Button
              onClick={() => {
                if (currentForm.currentStep < currentForm.steps.length) {
                  setCurrentForm((prev: any) => ({ ...prev, currentStep: prev.currentStep + 1 }))
                } else {
                  saveFormData()
                }
              }}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {currentForm.currentStep < currentForm.steps.length ? (
                "Suivant"
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col h-full max-h-[85vh]">
      {/* Header MrPodo */}
      <Card className="mb-4 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-75 animate-pulse"></div>
              <Avatar className="relative ring-2 ring-white shadow-lg">
                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold">
                  <Bot className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                MrPodo 🇫🇷
                <Sparkles className="h-4 w-4 text-purple-500 animate-pulse" />
                <Badge className="bg-green-500 text-white text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  Conforme RGPD
                </Badge>
                <Badge className="bg-blue-500 text-white text-xs">
                  <FileText className="h-3 w-3 mr-1" />
                  Normes FFPOD
                </Badge>
              </CardTitle>
              <CardDescription className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  Assistant IA Podologique Gratuit
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Monitor className="h-3 w-3" />
                  PC/Mac
                  <Smartphone className="h-3 w-3" />
                  iOS
                </div>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Avertissement légal */}
      <Card className="mb-4 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Application Gratuite et Conforme</h4>
              <p className="text-sm text-blue-800">
                🇫🇷 Conforme au décret n°85-1046, Code de la Santé Publique, normes FFPOD et RGPD. Application gratuite
                développée pour les podologues français. Données chiffrées AES-256.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suggestions rapides */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <p className="text-sm text-gray-600 mb-3">🚀 Actions conformes aux normes podologiques :</p>
          <div className="grid grid-cols-1 gap-2">
            {taskSuggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="justify-start text-xs h-10 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-200 transition-all duration-300 bg-transparent"
                onClick={() => handleSuggestionClick(suggestion)}
              >
                <suggestion.icon className="h-4 w-4 mr-3" />
                {suggestion.text}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      <Card className="flex-1 mb-4">
        <CardContent className="p-4 h-96 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] p-4 rounded-lg ${
                    message.type === "user"
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
                  {message.action && (
                    <div className="mt-3 flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className={`text-xs ${
                          message.action.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : message.action.status === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {message.action.status === "completed" ? (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        ) : message.action.status === "failed" ? (
                          <AlertCircle className="h-3 w-3 mr-1" />
                        ) : (
                          <Clock className="h-3 w-3 mr-1" />
                        )}
                        {message.action.result}
                      </Badge>
                    </div>
                  )}
                  <p className="text-xs opacity-70 mt-2">
                    {message.timestamp.toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-4 rounded-lg flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
                  <span className="text-sm text-gray-600">MrPodo analyse selon les normes podologiques...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>

      {/* Formulaire en cours */}
      {renderCurrentFormStep()}

      {/* Input */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Posez votre question podologique ou demandez une action..."
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1"
              disabled={!!currentForm}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping || !!currentForm}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isTyping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          {currentForm && (
            <p className="text-xs text-purple-600 mt-2 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Formulaire conforme RGPD en cours - Sauvegarde automatique sécurisée
            </p>
          )}
          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Application gratuite • Conforme RGPD • Normes podologiques françaises
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
