"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Camera, Eye, Search, Upload, Plus, Trash2, Save, X, FileImage, AlertTriangle, Shield } from "lucide-react"
import { storage } from "@/lib/storage"

interface PathologyImage {
  id: string
  name: string
  category: string
  severity: "Léger" | "Modéré" | "Sévère"
  description: string
  treatment: string
  image: string
  patientId?: string
  date: Date
  notes: string
  isReference: boolean
}

export default function PathologyImages() {
  const [pathologies, setPathologies] = useState<PathologyImage[]>([])
  const [filteredPathologies, setFilteredPathologies] = useState<PathologyImage[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState<PathologyImage | null>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [newPathology, setNewPathology] = useState<Partial<PathologyImage>>({
    name: "",
    category: "",
    severity: "Léger",
    description: "",
    treatment: "",
    notes: "",
    isReference: false,
  })

  // Images de référence podologiques conformes aux normes françaises
  const referencePathologies: PathologyImage[] = [
    {
      id: "ref-1",
      name: "Ongle Incarné Grade I",
      category: "Ongles",
      severity: "Léger",
      description: "Ongle incarné débutant avec légère inflammation péri-unguéale",
      treatment: "Coupe d'ongle orthonyxie, bains antiseptiques, surveillance",
      image: "/placeholder.svg?height=300&width=400&text=Ongle+Incarné+Grade+I",
      date: new Date(),
      notes: "Conforme aux recommandations HAS - Prise en charge podologique",
      isReference: true,
    },
    {
      id: "ref-2",
      name: "Verrue Plantaire Myrmécie",
      category: "Verrues",
      severity: "Modéré",
      description: "Verrue plantaire profonde avec points noirs caractéristiques",
      treatment: "Cryothérapie, acide salicylique 40%, protection orthoplastie",
      image: "/placeholder.svg?height=300&width=400&text=Verrue+Plantaire",
      date: new Date(),
      notes: "Traitement selon protocole FFPOD - Code NGAP AMK",
      isReference: true,
    },
    {
      id: "ref-3",
      name: "Mycose Interdigitale",
      category: "Mycoses",
      severity: "Modéré",
      description: "Intertrigo mycosique avec desquamation et fissuration",
      treatment: "Antifongique topique, hygiène podologique, conseils préventifs",
      image: "/placeholder.svg?height=300&width=400&text=Mycose+Interdigitale",
      date: new Date(),
      notes: "Diagnostic différentiel - Orientation médicale si nécessaire",
      isReference: true,
    },
    {
      id: "ref-4",
      name: "Hallux Valgus Stade II",
      category: "Déformations",
      severity: "Sévère",
      description: "Déformation avec angle HV > 30°, bursite médiale",
      treatment: "Orthèse corrective, rééducation, orientation chirurgicale",
      image: "/placeholder.svg?height=300&width=400&text=Hallux+Valgus",
      date: new Date(),
      notes: "Mesure angulaire - Collaboration médico-podologique",
      isReference: true,
    },
    {
      id: "ref-5",
      name: "Callosité Plantaire",
      category: "Hyperkératoses",
      severity: "Léger",
      description: "Hyperkératose plantaire métatarsienne par hyperpression",
      treatment: "Débridement, orthèse plantaire, rééquilibrage podologique",
      image: "/placeholder.svg?height=300&width=400&text=Callosité+Plantaire",
      date: new Date(),
      notes: "Analyse posturale - Semelles orthopédiques sur prescription",
      isReference: true,
    },
    {
      id: "ref-6",
      name: "Cor Dorsal",
      category: "Hyperkératoses",
      severity: "Modéré",
      description: "Cor dur dorsal par conflit chaussage",
      treatment: "Débridement, protection silicone, conseils chaussage",
      image: "/placeholder.svg?height=300&width=400&text=Cor+Dorsal",
      date: new Date(),
      notes: "Prévention récidive - Éducation patient",
      isReference: true,
    },
    {
      id: "ref-7",
      name: "Fissure Talonnière",
      category: "Fissures",
      severity: "Modéré",
      description: "Rhagades talonnières avec sécheresse cutanée",
      treatment: "Débridement doux, émollients, protection",
      image: "/placeholder.svg?height=300&width=400&text=Fissure+Talonnière",
      date: new Date(),
      notes: "Recherche étiologie - Diabète, hypothyroïdie",
      isReference: true,
    },
    {
      id: "ref-8",
      name: "Onychomycose",
      category: "Ongles",
      severity: "Sévère",
      description: "Onychomycose distale avec épaississement unguéal",
      treatment: "Débridement, antifongique local, orientation médicale",
      image: "/placeholder.svg?height=300&width=400&text=Onychomycose",
      date: new Date(),
      notes: "Prélèvement mycologique - Traitement systémique si nécessaire",
      isReference: true,
    },
  ]

  const categories = [
    "Ongles",
    "Verrues",
    "Mycoses",
    "Hyperkératoses",
    "Déformations",
    "Fissures",
    "Ulcérations",
    "Troubles Vasculaires",
    "Pathologies Diabétiques",
  ]

  useEffect(() => {
    loadPathologies()
  }, [])

  useEffect(() => {
    filterPathologies()
  }, [pathologies, searchTerm, selectedCategory])

  const loadPathologies = () => {
    const data = storage.getData()
    const userPathologies = data.pathologyImages || []
    setPathologies([...referencePathologies, ...userPathologies])
  }

  const filterPathologies = () => {
    let filtered = pathologies

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.treatment.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory)
    }

    setFilteredPathologies(filtered)
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsCameraActive(true)
      }
    } catch (error) {
      console.error("Erreur accès caméra:", error)
      alert("Impossible d'accéder à la caméra. Vérifiez les permissions.")
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsCameraActive(false)
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current
      const video = videoRef.current

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL("image/jpeg", 0.8)

        setNewPathology((prev) => ({ ...prev, image: imageData }))
        stopCamera()

        // Notification de succès
        const notification = document.createElement("div")
        notification.className =
          "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
        notification.innerHTML = `
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="font-medium">Photo capturée avec succès !</span>
          </div>
        `
        document.body.appendChild(notification)
        setTimeout(() => notification.remove(), 3000)
      }
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Le fichier est trop volumineux (max 5MB)")
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const imageData = e.target?.result as string
        setNewPathology((prev) => ({ ...prev, image: imageData }))

        // Notification de succès
        const notification = document.createElement("div")
        notification.className =
          "fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
        notification.innerHTML = `
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span class="font-medium">Image importée avec succès !</span>
          </div>
        `
        document.body.appendChild(notification)
        setTimeout(() => notification.remove(), 3000)
      }
      reader.readAsDataURL(file)
    }
  }

  const savePathology = () => {
    if (!newPathology.name || !newPathology.category || !newPathology.image) {
      alert("Veuillez remplir tous les champs obligatoires")
      return
    }

    const pathologyToSave: PathologyImage = {
      id: Date.now().toString(),
      name: newPathology.name!,
      category: newPathology.category!,
      severity: newPathology.severity!,
      description: newPathology.description!,
      treatment: newPathology.treatment!,
      image: newPathology.image!,
      date: new Date(),
      notes: newPathology.notes!,
      isReference: false,
    }

    const data = storage.getData()
    if (!data.pathologyImages) data.pathologyImages = []
    data.pathologyImages.push(pathologyToSave)
    storage.saveData(data)

    loadPathologies()
    setIsAddDialogOpen(false)
    setNewPathology({
      name: "",
      category: "",
      severity: "Léger",
      description: "",
      treatment: "",
      notes: "",
      isReference: false,
    })

    // Notification de succès
    const notification = document.createElement("div")
    notification.className =
      "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
    notification.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <span class="font-medium">Pathologie ajoutée à votre atlas !</span>
      </div>
    `
    document.body.appendChild(notification)
    setTimeout(() => notification.remove(), 3000)
  }

  const deletePathology = (id: string) => {
    const data = storage.getData()
    if (data.pathologyImages) {
      data.pathologyImages = data.pathologyImages.filter((p: any) => p.id !== id)
      storage.saveData(data)
      loadPathologies()
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Léger":
        return "bg-green-100 text-green-800 border-green-200"
      case "Modéré":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "Sévère":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const PathologyCard = ({ pathology }: { pathology: PathologyImage }) => (
    <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-white to-slate-50 hover:from-slate-50 hover:to-blue-50 transform hover:-translate-y-2 cursor-pointer overflow-hidden">
      <div className="relative">
        <img
          src={pathology.image || "/placeholder.svg"}
          alt={pathology.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          crossOrigin="anonymous"
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <Badge className={getSeverityColor(pathology.severity)}>{pathology.severity}</Badge>
          {pathology.isReference && (
            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
              <Shield className="h-3 w-3 mr-1" />
              Référence
            </Badge>
          )}
        </div>
        <div className="absolute top-2 left-2">
          <Badge variant="outline" className="bg-white/90 text-gray-700">
            {pathology.category}
          </Badge>
        </div>
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="text-lg group-hover:text-blue-900 transition-colors">{pathology.name}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600 line-clamp-2">{pathology.description}</p>

        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-xs font-medium text-blue-900 mb-1">Traitement recommandé :</p>
          <p className="text-xs text-blue-700">{pathology.treatment}</p>
        </div>

        {pathology.notes && (
          <div className="bg-purple-50 p-3 rounded-lg">
            <p className="text-xs font-medium text-purple-900 mb-1">Notes cliniques :</p>
            <p className="text-xs text-purple-700">{pathology.notes}</p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 bg-transparent hover:bg-blue-50"
            onClick={() => {
              setSelectedImage(pathology)
              setIsViewDialogOpen(true)
            }}
          >
            <Eye className="h-3 w-3 mr-1" />
            Voir
          </Button>
          {!pathology.isReference && (
            <Button
              size="sm"
              variant="outline"
              className="bg-transparent hover:bg-red-50 text-red-600 border-red-200"
              onClick={() => {
                if (confirm("Supprimer cette pathologie ?")) {
                  deletePathology(pathology.id)
                }
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
            Atlas Pathologique Podologique 🇫🇷
          </h1>
          <p className="text-xl text-gray-600 mt-2">Référentiel conforme aux normes FFPOD et recommandations HAS</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2">
            <Shield className="h-4 w-4 mr-2" />
            Conforme RGPD
          </Badge>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                <Plus className="h-4 w-4 mr-2" />
                Ajouter Pathologie
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Ajouter une Pathologie</DialogTitle>
                <DialogDescription>
                  Documentez un cas clinique avec photo pour enrichir votre atlas personnel
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Capture/Import d'image */}
                <div className="space-y-4">
                  <Label>Image de la pathologie *</Label>

                  {!newPathology.image ? (
                    <div className="space-y-4">
                      {!isCameraActive ? (
                        <div className="grid grid-cols-2 gap-4">
                          <Button
                            type="button"
                            variant="outline"
                            className="h-32 flex-col gap-2 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100"
                            onClick={startCamera}
                          >
                            <Camera className="h-8 w-8 text-blue-500" />
                            <span>Prendre une Photo</span>
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            className="h-32 flex-col gap-2 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload className="h-8 w-8 text-green-500" />
                            <span>Importer Image</span>
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="relative bg-black rounded-lg overflow-hidden">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                              <Button
                                type="button"
                                onClick={capturePhoto}
                                className="bg-white text-black hover:bg-gray-100"
                              >
                                <Camera className="h-4 w-4 mr-2" />
                                Capturer
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={stopCamera}
                                className="bg-white text-black hover:bg-gray-100"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Annuler
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={newPathology.image || "/placeholder.svg"}
                        alt="Pathologie"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/90 hover:bg-white"
                        onClick={() => setNewPathology((prev) => ({ ...prev, image: undefined }))}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nom de la pathologie *</Label>
                    <Input
                      value={newPathology.name || ""}
                      onChange={(e) => setNewPathology((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex: Ongle incarné grade II"
                    />
                  </div>
                  <div>
                    <Label>Catégorie *</Label>
                    <Select
                      value={newPathology.category || ""}
                      onValueChange={(value) => setNewPathology((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Sévérité</Label>
                  <Select
                    value={newPathology.severity || "Léger"}
                    onValueChange={(value: any) => setNewPathology((prev) => ({ ...prev, severity: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Léger">Léger</SelectItem>
                      <SelectItem value="Modéré">Modéré</SelectItem>
                      <SelectItem value="Sévère">Sévère</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Description clinique</Label>
                  <Textarea
                    value={newPathology.description || ""}
                    onChange={(e) => setNewPathology((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Description détaillée des signes cliniques observés..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Traitement recommandé</Label>
                  <Textarea
                    value={newPathology.treatment || ""}
                    onChange={(e) => setNewPathology((prev) => ({ ...prev, treatment: e.target.value }))}
                    placeholder="Protocole de traitement podologique..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Notes cliniques</Label>
                  <Textarea
                    value={newPathology.notes || ""}
                    onChange={(e) => setNewPathology((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Observations particulières, évolution, recommandations..."
                    rows={2}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={savePathology} className="bg-green-500 hover:bg-green-600">
                  <Save className="h-4 w-4 mr-2" />
                  Sauvegarder
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Rechercher par nom, description, traitement..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 text-lg border-0 bg-slate-50 focus:bg-white transition-all duration-300"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-64 h-12">
                <SelectValue placeholder="Toutes catégories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Avertissement légal */}
      <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-orange-900 mb-1">Avertissement Professionnel</h4>
              <p className="text-sm text-orange-800">
                Cet atlas est un outil d'aide au diagnostic. Toute décision thérapeutique doit respecter les compétences
                podologiques définies par le décret n°85-1046 et les recommandations de la FFPOD. En cas de doute,
                orientation vers un médecin conformément à l'article R.4322-1 du Code de la Santé Publique.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grille des pathologies */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredPathologies.map((pathology) => (
          <PathologyCard key={pathology.id} pathology={pathology} />
        ))}
      </div>

      {filteredPathologies.length === 0 && (
        <Card>
          <CardContent className="text-center py-16">
            <FileImage className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune pathologie trouvée</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedCategory !== "all"
                ? "Aucun résultat pour vos critères de recherche"
                : "Commencez à documenter vos cas cliniques"}
            </p>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une Pathologie
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialog de visualisation */}
      {selectedImage && (
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedImage.name}
                {selectedImage.isReference && (
                  <Badge className="bg-blue-100 text-blue-800">
                    <Shield className="h-3 w-3 mr-1" />
                    Référence FFPOD
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription>
                {selectedImage.category} • {selectedImage.severity} • {selectedImage.date.toLocaleDateString("fr-FR")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <img
                src={selectedImage.image || "/placeholder.svg"}
                alt={selectedImage.name}
                className="w-full max-h-96 object-contain rounded-lg border"
                crossOrigin="anonymous"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Description Clinique</h4>
                  <p className="text-gray-700 text-sm">{selectedImage.description}</p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Traitement Recommandé</h4>
                  <p className="text-gray-700 text-sm">{selectedImage.treatment}</p>
                </div>
              </div>

              {selectedImage.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Notes Cliniques</h4>
                  <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg">{selectedImage.notes}</p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Canvas caché pour capture photo */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
