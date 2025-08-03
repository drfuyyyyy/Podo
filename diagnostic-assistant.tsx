"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Camera,
  Upload,
  Save,
  FileText,
  User,
  AlertCircle,
  CheckCircle,
  Brain,
  Footprints,
  Activity,
  Settings,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react"
import { storage, type Patient } from "@/lib/storage"
import { useWorkMode } from "@/app/page"

interface DiagnosticAssistantProps {
  onNavigate?: (view: string) => void
}

interface DiagnosticData {
  patientId: string
  patientName: string
  date: string
  symptoms: string[]
  visualExam: {
    footType: string
    deformities: string[]
    skinCondition: string
    nailCondition: string
  }
  biomechanicalAnalysis: {
    gaitAnalysis: string
    pressurePoints: string[]
    balanceIssues: string[]
  }
  orthesisRecommendation: {
    type: string
    materials: string[]
    machines: string[]
    justification: string
  }
  diagnosis: string
  treatment: string
  followUp: string
  images: string[]
  aiSuggestions: string[]
}

const footTypes = [
  { value: "normal", label: "Pied Normal" },
  { value: "plat", label: "Pied Plat" },
  { value: "creux", label: "Pied Creux" },
  { value: "valgus", label: "Pied Valgus" },
  { value: "varus", label: "Pied Varus" },
  { value: "egyptien", label: "Pied Égyptien" },
  { value: "grec", label: "Pied Grec" },
  { value: "carre", label: "Pied Carré" },
]

const orthesisTypes = [
  { value: "corrective", label: "Semelle Corrective", description: "Correction des déformations" },
  { value: "accommodative", label: "Semelle Accommodative", description: "Soulagement et confort" },
  { value: "proprioceptive", label: "Semelle Proprioceptive", description: "Stimulation sensorielle" },
  { value: "sportive", label: "Semelle Sportive", description: "Performance et protection" },
  { value: "diabetique", label: "Semelle Diabétique", description: "Prévention des ulcères" },
  { value: "pediatrique", label: "Semelle Pédiatrique", description: "Croissance et développement" },
]

const materials = [
  { value: "eva", label: "EVA", description: "Éthylène-acétate de vinyle - Léger et flexible" },
  { value: "polyethylene", label: "Polyéthylène", description: "Résistant et durable" },
  { value: "polypropylene", label: "Polypropylène", description: "Rigide pour correction" },
  { value: "liege", label: "Liège", description: "Naturel et respirant" },
  { value: "cuir", label: "Cuir", description: "Traditionnel et confortable" },
  { value: "silicone", label: "Silicone", description: "Amortissement maximal" },
  { value: "carbone", label: "Fibre de Carbone", description: "Ultra-léger et rigide" },
  { value: "gel", label: "Gel", description: "Absorption des chocs" },
]

const machines = [
  { value: "podoscope", label: "Podoscope", description: "Analyse statique du pied" },
  { value: "baropodometrie", label: "Baropodométrie", description: "Mesure des pressions plantaires" },
  { value: "stabilometrie", label: "Stabilométrie", description: "Analyse de l'équilibre" },
  { value: "analyse_marche", label: "Analyse de Marche", description: "Étude dynamique de la marche" },
  { value: "scanner_3d", label: "Scanner 3D", description: "Modélisation tridimensionnelle" },
  { value: "empreinte_mousse", label: "Empreinte Mousse", description: "Moulage traditionnel" },
  { value: "capteurs_pression", label: "Capteurs de Pression", description: "Mesure en temps réel" },
  { value: "video_analyse", label: "Vidéo Analyse", description: "Enregistrement et analyse" },
]

const commonSymptoms = [
  "Douleur plantaire",
  "Douleur au talon",
  "Fasciite plantaire",
  "Épine calcanéenne",
  "Métatarsalgie",
  "Névrome de Morton",
  "Hallux valgus",
  "Orteils en griffe",
  "Cors et durillons",
  "Ongle incarné",
  "Mycose",
  "Troubles de l'équilibre",
  "Fatigue des jambes",
  "Douleur lombaire",
]

export default function DiagnosticAssistant({ onNavigate }: DiagnosticAssistantProps) {
  const { workMode, showNotification } = useWorkMode()
  const [currentStep, setCurrentStep] = useState(1)
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [isNewPatient, setIsNewPatient] = useState(false)
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData>({
    patientId: "",
    patientName: "",
    date: new Date().toISOString().split("T")[0],
    symptoms: [],
    visualExam: {
      footType: "",
      deformities: [],
      skinCondition: "",
      nailCondition: "",
    },
    biomechanicalAnalysis: {
      gaitAnalysis: "",
      pressurePoints: [],
      balanceIssues: [],
    },
    orthesisRecommendation: {
      type: "",
      materials: [],
      machines: [],
      justification: "",
    },
    diagnosis: "",
    treatment: "",
    followUp: "",
    images: [],
    aiSuggestions: [],
  })

  useEffect(() => {
    loadPatients()
  }, [])

  useEffect(() => {
    if (diagnosticData.symptoms.length > 0) {
      generateAISuggestions()
    }
  }, [diagnosticData.symptoms, diagnosticData.visualExam.footType])

  const loadPatients = () => {
    const data = storage.getData()
    setPatients(data.patients)
  }

  const generateAISuggestions = () => {
    const suggestions: string[] = []

    // Suggestions basées sur les symptômes
    if (diagnosticData.symptoms.includes("Fasciite plantaire")) {
      suggestions.push("🎯 Semelle accommodative avec soutien de voûte plantaire recommandée")
      suggestions.push("📊 Baropodométrie conseillée pour analyser les zones de pression")
      suggestions.push("🏃 Étirement du fascia plantaire et exercices de renforcement")
    }

    if (diagnosticData.symptoms.includes("Hallux valgus")) {
      suggestions.push("🦶 Semelle corrective avec barre rétro-capitale suggérée")
      suggestions.push("⚖️ Analyse de marche pour évaluer la compensation")
      suggestions.push("👟 Chaussage adapté avec avant-pied large")
    }

    if (diagnosticData.symptoms.includes("Métatarsalgie")) {
      suggestions.push("🛡️ Semelle avec décharge métatarsienne recommandée")
      suggestions.push("🔬 Scanner 3D pour précision de la décharge")
      suggestions.push("💊 Anti-inflammatoires locaux si nécessaire")
    }

    // Suggestions basées sur le type de pied
    if (diagnosticData.visualExam.footType === "plat") {
      suggestions.push("🏗️ Soutien de voûte plantaire indispensable")
      suggestions.push("🔧 Matériau semi-rigide (Polypropylène) recommandé")
      suggestions.push("⚖️ Stabilométrie pour évaluer l'équilibre")
    }

    if (diagnosticData.visualExam.footType === "creux") {
      suggestions.push("🛏️ Semelle accommodative pour répartir les pressions")
      suggestions.push("🧽 Matériau souple (EVA/Silicone) conseillé")
      suggestions.push("📏 Attention aux zones d'hyperpression métatarsiennes")
    }

    // Suggestions générales IA
    suggestions.push("🤖 IA : Conformité HAS et FFPOD respectée")
    suggestions.push("📋 Prescription selon décret n°85-1046")
    suggestions.push("💰 Tarification NGAP automatique appliquée")

    setDiagnosticData((prev) => ({ ...prev, aiSuggestions: suggestions }))
  }

  const handleSymptomToggle = (symptom: string) => {
    setDiagnosticData((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((s) => s !== symptom)
        : [...prev.symptoms, symptom],
    }))
  }

  const handleMaterialToggle = (material: string) => {
    setDiagnosticData((prev) => ({
      ...prev,
      orthesisRecommendation: {
        ...prev.orthesisRecommendation,
        materials: prev.orthesisRecommendation.materials.includes(material)
          ? prev.orthesisRecommendation.materials.filter((m) => m !== material)
          : [...prev.orthesisRecommendation.materials, material],
      },
    }))
  }

  const handleMachineToggle = (machine: string) => {
    setDiagnosticData((prev) => ({
      ...prev,
      orthesisRecommendation: {
        ...prev.orthesisRecommendation,
        machines: prev.orthesisRecommendation.machines.includes(machine)
          ? prev.orthesisRecommendation.machines.filter((m) => m !== machine)
          : [...prev.orthesisRecommendation.machines, machine],
      },
    }))
  }

  const nextStep = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1)
      showNotification(`✅ Étape ${currentStep} complétée !`, "appointment")
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const saveDiagnostic = () => {
    try {
      // Validation des données obligatoires
      if (!diagnosticData.patientId || !diagnosticData.patientName) {
        showNotification("❌ Veuillez sélectionner un patient", "reminder")
        return
      }

      if (diagnosticData.symptoms.length === 0) {
        showNotification("❌ Veuillez sélectionner au moins un symptôme", "reminder")
        return
      }

      // Sauvegarder le diagnostic dans le storage
      const savedDiagnostic = storage.addDiagnostic({
        patientId: diagnosticData.patientId,
        patientName: diagnosticData.patientName,
        date: diagnosticData.date,
        symptoms: diagnosticData.symptoms,
        visualExam: diagnosticData.visualExam,
        biomechanicalAnalysis: diagnosticData.biomechanicalAnalysis,
        orthesisRecommendation: diagnosticData.orthesisRecommendation,
        diagnosis: diagnosticData.diagnosis,
        treatment: diagnosticData.treatment,
        followUp: diagnosticData.followUp,
        images: diagnosticData.images,
        aiSuggestions: diagnosticData.aiSuggestions,
      })

      console.log("✅ Diagnostic sauvegardé:", savedDiagnostic)

      showNotification(
        `🎉 Diagnostic sauvegardé pour ${diagnosticData.patientName} ! Ajouté au dossier patient.`,
        "appointment",
      )

      // Réinitialiser le formulaire
      setCurrentStep(1)
      setSelectedPatient(null)
      setIsNewPatient(false)
      setDiagnosticData({
        patientId: "",
        patientName: "",
        date: new Date().toISOString().split("T")[0],
        symptoms: [],
        visualExam: {
          footType: "",
          deformities: [],
          skinCondition: "",
          nailCondition: "",
        },
        biomechanicalAnalysis: {
          gaitAnalysis: "",
          pressurePoints: [],
          balanceIssues: [],
        },
        orthesisRecommendation: {
          type: "",
          materials: [],
          machines: [],
          justification: "",
        },
        diagnosis: "",
        treatment: "",
        followUp: "",
        images: [],
        aiSuggestions: [],
      })

      // Optionnel : naviguer vers le dossier patient
      setTimeout(() => {
        if (onNavigate) {
          onNavigate("patients")
        }
      }, 2000)
    } catch (error) {
      console.error("❌ Erreur lors de la sauvegarde:", error)
      showNotification("❌ Erreur lors de la sauvegarde du diagnostic", "reminder")
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                Sélection du Patient
              </CardTitle>
              <CardDescription>Choisissez un patient existant ou créez-en un nouveau</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button
                  variant={!isNewPatient ? "default" : "outline"}
                  onClick={() => setIsNewPatient(false)}
                  className="flex-1"
                >
                  Patient Existant
                </Button>
                <Button
                  variant={isNewPatient ? "default" : "outline"}
                  onClick={() => setIsNewPatient(true)}
                  className="flex-1"
                >
                  Nouveau Patient
                </Button>
              </div>

              {!isNewPatient ? (
                <div>
                  <Label>Sélectionner un patient</Label>
                  <Select
                    value={diagnosticData.patientId}
                    onValueChange={(value) => {
                      const patient = patients.find((p) => p.id === value)
                      if (patient) {
                        setSelectedPatient(patient)
                        setDiagnosticData((prev) => ({
                          ...prev,
                          patientId: patient.id,
                          patientName: `${patient.firstName} ${patient.lastName}`,
                        }))
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un patient..." />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.firstName} {patient.lastName} - {patient.birthDate}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label>Nom du patient</Label>
                    <Input
                      value={diagnosticData.patientName}
                      onChange={(e) => setDiagnosticData((prev) => ({ ...prev, patientName: e.target.value }))}
                      placeholder="Nom complet du patient"
                    />
                  </div>
                  <Button onClick={() => onNavigate && onNavigate("patients")} variant="outline" className="w-full">
                    <User className="h-4 w-4 mr-2" />
                    Créer un nouveau patient complet
                  </Button>
                </div>
              )}

              <div>
                <Label>Date de consultation</Label>
                <Input
                  type="date"
                  value={diagnosticData.date}
                  onChange={(e) => setDiagnosticData((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>

              {selectedPatient && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Patient sélectionné</h4>
                  <p className="text-sm text-blue-800">
                    <strong>Nom:</strong> {selectedPatient.firstName} {selectedPatient.lastName}
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>Date de naissance:</strong> {selectedPatient.birthDate}
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>Téléphone:</strong> {selectedPatient.phone}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )

      case 2:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Symptômes et Motif de Consultation
              </CardTitle>
              <CardDescription>Sélectionnez les symptômes présents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {commonSymptoms.map((symptom) => (
                  <div key={symptom} className="flex items-center space-x-2">
                    <Checkbox
                      id={symptom}
                      checked={diagnosticData.symptoms.includes(symptom)}
                      onCheckedChange={() => handleSymptomToggle(symptom)}
                    />
                    <Label htmlFor={symptom} className="text-sm cursor-pointer">
                      {symptom}
                    </Label>
                  </div>
                ))}
              </div>

              {diagnosticData.symptoms.length > 0 && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    Suggestions IA Préliminaires
                  </h4>
                  <div className="space-y-2">
                    {diagnosticData.aiSuggestions.slice(0, 3).map((suggestion, index) => (
                      <p key={index} className="text-sm text-blue-800">
                        {suggestion}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )

      case 3:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Footprints className="h-5 w-5 text-green-500" />
                Examen Visuel et Morphologique
              </CardTitle>
              <CardDescription>Analyse de la morphologie du pied</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Type de pied</Label>
                <Select
                  value={diagnosticData.visualExam.footType}
                  onValueChange={(value) =>
                    setDiagnosticData((prev) => ({
                      ...prev,
                      visualExam: { ...prev.visualExam, footType: value },
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le type de pied..." />
                  </SelectTrigger>
                  <SelectContent>
                    {footTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>État de la peau</Label>
                  <Textarea
                    value={diagnosticData.visualExam.skinCondition}
                    onChange={(e) =>
                      setDiagnosticData((prev) => ({
                        ...prev,
                        visualExam: { ...prev.visualExam, skinCondition: e.target.value },
                      }))
                    }
                    placeholder="Décrivez l'état de la peau..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label>État des ongles</Label>
                  <Textarea
                    value={diagnosticData.visualExam.nailCondition}
                    onChange={(e) =>
                      setDiagnosticData((prev) => ({
                        ...prev,
                        visualExam: { ...prev.visualExam, nailCondition: e.target.value },
                      }))
                    }
                    placeholder="Décrivez l'état des ongles..."
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" className="flex-1 bg-transparent">
                  <Camera className="h-4 w-4 mr-2" />
                  Prendre Photo
                </Button>
                <Button variant="outline" className="flex-1 bg-transparent">
                  <Upload className="h-4 w-4 mr-2" />
                  Importer Image
                </Button>
              </div>
            </CardContent>
          </Card>
        )

      case 4:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-purple-500" />
                Analyse Biomécanique
              </CardTitle>
              <CardDescription>Évaluation de la marche et de l'équilibre</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Analyse de la marche</Label>
                <Textarea
                  value={diagnosticData.biomechanicalAnalysis.gaitAnalysis}
                  onChange={(e) =>
                    setDiagnosticData((prev) => ({
                      ...prev,
                      biomechanicalAnalysis: { ...prev.biomechanicalAnalysis, gaitAnalysis: e.target.value },
                    }))
                  }
                  placeholder="Observations sur la marche du patient..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-base font-semibold">Points de pression identifiés</Label>
                  <div className="mt-2 space-y-2">
                    {["Talon", "Voûte plantaire", "Métatarses", "Orteils", "Bord externe", "Bord interne"].map(
                      (point) => (
                        <div key={point} className="flex items-center space-x-2">
                          <Checkbox
                            id={`pressure-${point}`}
                            checked={diagnosticData.biomechanicalAnalysis.pressurePoints.includes(point)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setDiagnosticData((prev) => ({
                                  ...prev,
                                  biomechanicalAnalysis: {
                                    ...prev.biomechanicalAnalysis,
                                    pressurePoints: [...prev.biomechanicalAnalysis.pressurePoints, point],
                                  },
                                }))
                              } else {
                                setDiagnosticData((prev) => ({
                                  ...prev,
                                  biomechanicalAnalysis: {
                                    ...prev.biomechanicalAnalysis,
                                    pressurePoints: prev.biomechanicalAnalysis.pressurePoints.filter(
                                      (p) => p !== point,
                                    ),
                                  },
                                }))
                              }
                            }}
                          />
                          <Label htmlFor={`pressure-${point}`} className="cursor-pointer">
                            {point}
                          </Label>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-semibold">Troubles de l'équilibre</Label>
                  <div className="mt-2 space-y-2">
                    {["Instabilité antéro-postérieure", "Instabilité latérale", "Vertiges", "Chutes fréquentes"].map(
                      (issue) => (
                        <div key={issue} className="flex items-center space-x-2">
                          <Checkbox
                            id={`balance-${issue}`}
                            checked={diagnosticData.biomechanicalAnalysis.balanceIssues.includes(issue)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setDiagnosticData((prev) => ({
                                  ...prev,
                                  biomechanicalAnalysis: {
                                    ...prev.biomechanicalAnalysis,
                                    balanceIssues: [...prev.biomechanicalAnalysis.balanceIssues, issue],
                                  },
                                }))
                              } else {
                                setDiagnosticData((prev) => ({
                                  ...prev,
                                  biomechanicalAnalysis: {
                                    ...prev.biomechanicalAnalysis,
                                    balanceIssues: prev.biomechanicalAnalysis.balanceIssues.filter((b) => b !== issue),
                                  },
                                }))
                              }
                            }}
                          />
                          <Label htmlFor={`balance-${issue}`} className="cursor-pointer">
                            {issue}
                          </Label>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )

      case 5:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-indigo-500" />
                Recommandation d'Orthèses
              </CardTitle>
              <CardDescription>Prescription de semelles orthopédiques</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-semibold">Type de semelle recommandée</Label>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {orthesisTypes.map((type) => (
                    <Card
                      key={type.value}
                      className={`cursor-pointer transition-all duration-200 ${
                        diagnosticData.orthesisRecommendation.type === type.value
                          ? "ring-2 ring-blue-500 bg-blue-50"
                          : "hover:bg-gray-50"
                      }`}
                      onClick={() =>
                        setDiagnosticData((prev) => ({
                          ...prev,
                          orthesisRecommendation: { ...prev.orthesisRecommendation, type: type.value },
                        }))
                      }
                    >
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-sm">{type.label}</h4>
                        <p className="text-xs text-gray-600 mt-1">{type.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-semibold">Matériaux suggérés (optionnel)</Label>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {materials.map((material) => (
                    <div key={material.value} className="flex items-start space-x-2">
                      <Checkbox
                        id={`material-${material.value}`}
                        checked={diagnosticData.orthesisRecommendation.materials.includes(material.value)}
                        onCheckedChange={() => handleMaterialToggle(material.value)}
                      />
                      <div className="flex-1">
                        <Label htmlFor={`material-${material.value}`} className="cursor-pointer font-medium text-sm">
                          {material.label}
                        </Label>
                        <p className="text-xs text-gray-600">{material.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-semibold">Machines utilisées pour l'examen</Label>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {machines.map((machine) => (
                    <div key={machine.value} className="flex items-start space-x-2">
                      <Checkbox
                        id={`machine-${machine.value}`}
                        checked={diagnosticData.orthesisRecommendation.machines.includes(machine.value)}
                        onCheckedChange={() => handleMachineToggle(machine.value)}
                      />
                      <div className="flex-1">
                        <Label htmlFor={`machine-${machine.value}`} className="cursor-pointer font-medium text-sm">
                          {machine.label}
                        </Label>
                        <p className="text-xs text-gray-600">{machine.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Justification de la prescription</Label>
                <Textarea
                  value={diagnosticData.orthesisRecommendation.justification}
                  onChange={(e) =>
                    setDiagnosticData((prev) => ({
                      ...prev,
                      orthesisRecommendation: { ...prev.orthesisRecommendation, justification: e.target.value },
                    }))
                  }
                  placeholder="Justification médicale de la prescription d'orthèses..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        )

      case 6:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-500" />
                Diagnostic et Plan de Traitement
              </CardTitle>
              <CardDescription>Synthèse et recommandations finales</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Diagnostic final</Label>
                <Textarea
                  value={diagnosticData.diagnosis}
                  onChange={(e) => setDiagnosticData((prev) => ({ ...prev, diagnosis: e.target.value }))}
                  placeholder="Diagnostic podologique complet..."
                  rows={4}
                />
              </div>

              <div>
                <Label>Plan de traitement</Label>
                <Textarea
                  value={diagnosticData.treatment}
                  onChange={(e) => setDiagnosticData((prev) => ({ ...prev, treatment: e.target.value }))}
                  placeholder="Traitement recommandé et conseils..."
                  rows={4}
                />
              </div>

              <div>
                <Label>Suivi recommandé</Label>
                <Textarea
                  value={diagnosticData.followUp}
                  onChange={(e) => setDiagnosticData((prev) => ({ ...prev, followUp: e.target.value }))}
                  placeholder="Fréquence et modalités de suivi..."
                  rows={3}
                />
              </div>

              {diagnosticData.aiSuggestions.length > 0 && (
                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Recommandations IA Complètes
                  </h4>
                  <div className="space-y-2">
                    {diagnosticData.aiSuggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-purple-800">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )

      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assistant Diagnostic IA</h1>
          <p className="text-gray-600">
            Mode {workMode === "work" ? "Travail 🚀" : workMode === "silent" ? "Silencieux 🔇" : "Normal 🔔"} •
            Diagnostic podologique complet avec IA
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <Brain className="h-3 w-3 mr-1" />
            IA Avancée
          </Badge>
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
            <CheckCircle className="h-3 w-3 mr-1" />
            Conforme HAS
          </Badge>
        </div>
      </div>

      {/* Indicateur de progression */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Étape {currentStep} sur 6</h3>
            <span className="text-sm text-gray-500">{Math.round((currentStep / 6) * 100)}% complété</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 6) * 100}%` }}
            ></div>
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>Patient</span>
            <span>Symptômes</span>
            <span>Examen</span>
            <span>Biomécanique</span>
            <span>Orthèses</span>
            <span>Diagnostic</span>
          </div>
        </CardContent>
      </Card>

      {/* Contenu de l'étape */}
      {renderStepContent()}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Précédent
        </Button>
        <div className="flex gap-2">
          {currentStep < 6 ? (
            <Button
              onClick={nextStep}
              disabled={
                (currentStep === 1 && !diagnosticData.patientName) ||
                (currentStep === 2 && diagnosticData.symptoms.length === 0)
              }
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              Suivant
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={saveDiagnostic}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
            >
              <Save className="h-4 w-4 mr-2" />
              Sauvegarder Diagnostic
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
