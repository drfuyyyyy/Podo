"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Calculator,
  History,
  Euro,
  Ruler,
  Delete,
  RotateCcw,
  Plus,
  Minus,
  X,
  Divide,
  Equal,
  Percent,
  PlusCircle,
  MinusCircle,
} from "lucide-react"

interface CalculationHistory {
  id: string
  expression: string
  result: string
  timestamp: Date
  type: "standard" | "podology" | "converter"
}

export default function CalculatorComponent() {
  const [display, setDisplay] = useState("0")
  const [previousValue, setPreviousValue] = useState<number | null>(null)
  const [operation, setOperation] = useState<string | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [history, setHistory] = useState<CalculationHistory[]>([])

  // Calculateur podologique
  const [consultationType, setConsultationType] = useState("AMK")
  const [quantity, setQuantity] = useState(1)
  const [tvaRate, setTvaRate] = useState(20)

  // Convertisseur
  const [inches, setInches] = useState("")
  const [centimeters, setCentimeters] = useState("")

  // Tarifs NGAP 2024
  const ngapTarifs = {
    AMK: 27.0, // Acte de Masso-Kinésithérapie
    AMC: 50.0, // Acte de Masso-Kinésithérapie Complexe
    AMS: 16.13, // Acte de Masso-Kinésithérapie Simple
    POD: 27.0, // Consultation podologique
    SEM: 120.0, // Semelle orthopédique
    ORT: 85.0, // Orthèse plantaire
  }

  useEffect(() => {
    // Charger l'historique depuis le localStorage
    const savedHistory = localStorage.getItem("calculator-history")
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        setHistory(parsed.map((item: any) => ({ ...item, timestamp: new Date(item.timestamp) })))
      } catch (error) {
        console.error("Erreur lors du chargement de l'historique:", error)
      }
    }
  }, [])

  const saveToHistory = (expression: string, result: string, type: "standard" | "podology" | "converter") => {
    const newEntry: CalculationHistory = {
      id: Date.now().toString(),
      expression,
      result,
      timestamp: new Date(),
      type,
    }

    const updatedHistory = [newEntry, ...history].slice(0, 50) // Garder seulement les 50 derniers
    setHistory(updatedHistory)
    localStorage.setItem("calculator-history", JSON.stringify(updatedHistory))
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem("calculator-history")
  }

  // Fonctions de la calculatrice standard
  const inputNumber = (num: string) => {
    if (waitingForOperand) {
      setDisplay(num)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === "0" ? num : display + num)
    }
  }

  const inputOperation = (nextOperation: string) => {
    const inputValue = Number.parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(inputValue)
    } else if (operation) {
      const currentValue = previousValue || 0
      const newValue = calculate(currentValue, inputValue, operation)

      setDisplay(String(newValue))
      setPreviousValue(newValue)
    }

    setWaitingForOperand(true)
    setOperation(nextOperation)
  }

  const calculate = (firstValue: number, secondValue: number, operation: string): number => {
    switch (operation) {
      case "+":
        return firstValue + secondValue
      case "-":
        return firstValue - secondValue
      case "×":
        return firstValue * secondValue
      case "÷":
        return secondValue !== 0 ? firstValue / secondValue : 0
      case "%":
        return firstValue % secondValue
      default:
        return secondValue
    }
  }

  const performCalculation = () => {
    const inputValue = Number.parseFloat(display)

    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation)
      const expression = `${previousValue} ${operation} ${inputValue}`

      setDisplay(String(newValue))
      saveToHistory(expression, String(newValue), "standard")
      setPreviousValue(null)
      setOperation(null)
      setWaitingForOperand(true)
    }
  }

  const clearDisplay = () => {
    setDisplay("0")
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(false)
  }

  const clearEntry = () => {
    setDisplay("0")
    setWaitingForOperand(false)
  }

  // Calculateur podologique
  const calculatePodologyPrice = () => {
    const basePrice = ngapTarifs[consultationType as keyof typeof ngapTarifs] || 0
    const subtotal = basePrice * quantity
    const tvaAmount = (subtotal * tvaRate) / 100
    const total = subtotal + tvaAmount

    const expression = `${consultationType} × ${quantity} + TVA ${tvaRate}%`
    const result = `${total.toFixed(2)}€ (HT: ${subtotal.toFixed(2)}€, TVA: ${tvaAmount.toFixed(2)}€)`

    saveToHistory(expression, result, "podology")
    return { subtotal, tvaAmount, total }
  }

  // Convertisseur
  const convertInchesToCm = (inches: number) => {
    return inches * 2.54
  }

  const convertCmToInches = (cm: number) => {
    return cm / 2.54
  }

  const handleInchesChange = (value: string) => {
    setInches(value)
    if (value && !isNaN(Number.parseFloat(value))) {
      const cm = convertInchesToCm(Number.parseFloat(value))
      setCentimeters(cm.toFixed(2))
      saveToHistory(`${value}" → cm`, `${cm.toFixed(2)} cm`, "converter")
    } else {
      setCentimeters("")
    }
  }

  const handleCentimetersChange = (value: string) => {
    setCentimeters(value)
    if (value && !isNaN(Number.parseFloat(value))) {
      const inch = convertCmToInches(Number.parseFloat(value))
      setInches(inch.toFixed(2))
      saveToHistory(`${value} cm → "`, `${inch.toFixed(2)}"`, "converter")
    } else {
      setInches("")
    }
  }

  const quickConversions = [
    { inches: 1, cm: 2.54 },
    { inches: 6, cm: 15.24 },
    { inches: 12, cm: 30.48 },
    { inches: 24, cm: 60.96 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-purple-900 bg-clip-text text-transparent">
            Calculatrice Podologique
          </h1>
          <p className="text-xl text-gray-600 mt-2">Calculs professionnels • Tarifs NGAP • Conversions</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2">
            <Calculator className="h-4 w-4 mr-2" />
            Calculatrice Pro
          </Badge>
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">🇫🇷 Tarifs NGAP 2024</Badge>
        </div>
      </div>

      <Tabs defaultValue="standard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="standard" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Standard
          </TabsTrigger>
          <TabsTrigger value="podology" className="flex items-center gap-2">
            <Euro className="h-4 w-4" />
            Podologie
          </TabsTrigger>
          <TabsTrigger value="converter" className="flex items-center gap-2">
            <Ruler className="h-4 w-4" />
            Convertisseur
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Historique
          </TabsTrigger>
        </TabsList>

        {/* Calculatrice Standard */}
        <TabsContent value="standard">
          <Card className="border-0 bg-gradient-to-br from-white to-slate-50 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-blue-500" />
                Calculatrice Standard
              </CardTitle>
              <CardDescription>Opérations mathématiques de base</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Écran */}
              <div className="bg-slate-900 text-white p-6 rounded-lg text-right">
                <div className="text-4xl font-mono font-bold">{display}</div>
                {operation && previousValue !== null && (
                  <div className="text-sm text-slate-400 mt-2">
                    {previousValue} {operation}
                  </div>
                )}
              </div>

              {/* Boutons */}
              <div className="grid grid-cols-4 gap-3">
                {/* Ligne 1 */}
                <Button
                  variant="outline"
                  onClick={clearDisplay}
                  className="h-14 text-lg font-semibold bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                >
                  C
                </Button>
                <Button
                  variant="outline"
                  onClick={clearEntry}
                  className="h-14 text-lg font-semibold bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200"
                >
                  CE
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inputOperation("%")}
                  className="h-14 text-lg font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
                >
                  <Percent className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inputOperation("÷")}
                  className="h-14 text-lg font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                >
                  <Divide className="h-5 w-5" />
                </Button>

                {/* Ligne 2 */}
                <Button variant="outline" onClick={() => inputNumber("7")} className="h-14 text-lg font-semibold">
                  7
                </Button>
                <Button variant="outline" onClick={() => inputNumber("8")} className="h-14 text-lg font-semibold">
                  8
                </Button>
                <Button variant="outline" onClick={() => inputNumber("9")} className="h-14 text-lg font-semibold">
                  9
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inputOperation("×")}
                  className="h-14 text-lg font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                >
                  <X className="h-5 w-5" />
                </Button>

                {/* Ligne 3 */}
                <Button variant="outline" onClick={() => inputNumber("4")} className="h-14 text-lg font-semibold">
                  4
                </Button>
                <Button variant="outline" onClick={() => inputNumber("5")} className="h-14 text-lg font-semibold">
                  5
                </Button>
                <Button variant="outline" onClick={() => inputNumber("6")} className="h-14 text-lg font-semibold">
                  6
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inputOperation("-")}
                  className="h-14 text-lg font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                >
                  <Minus className="h-5 w-5" />
                </Button>

                {/* Ligne 4 */}
                <Button variant="outline" onClick={() => inputNumber("1")} className="h-14 text-lg font-semibold">
                  1
                </Button>
                <Button variant="outline" onClick={() => inputNumber("2")} className="h-14 text-lg font-semibold">
                  2
                </Button>
                <Button variant="outline" onClick={() => inputNumber("3")} className="h-14 text-lg font-semibold">
                  3
                </Button>
                <Button
                  variant="outline"
                  onClick={() => inputOperation("+")}
                  className="h-14 text-lg font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                >
                  <Plus className="h-5 w-5" />
                </Button>

                {/* Ligne 5 */}
                <Button
                  variant="outline"
                  onClick={() => inputNumber("0")}
                  className="h-14 text-lg font-semibold col-span-2"
                >
                  0
                </Button>
                <Button variant="outline" onClick={() => inputNumber(".")} className="h-14 text-lg font-semibold">
                  .
                </Button>
                <Button
                  onClick={performCalculation}
                  className="h-14 text-lg font-semibold bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                >
                  <Equal className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calculateur Podologique */}
        <TabsContent value="podology">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 bg-gradient-to-br from-white to-slate-50 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Euro className="h-5 w-5 text-green-500" />
                  Tarifs NGAP 2024
                </CardTitle>
                <CardDescription>Calcul automatique des prix avec TVA</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Type de consultation</Label>
                  <Select value={consultationType} onValueChange={setConsultationType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AMK">AMK - Acte Masso-Kinésithérapie (27€)</SelectItem>
                      <SelectItem value="AMC">AMC - Acte Complexe (50€)</SelectItem>
                      <SelectItem value="AMS">AMS - Acte Simple (16.13€)</SelectItem>
                      <SelectItem value="POD">POD - Consultation Podologique (27€)</SelectItem>
                      <SelectItem value="SEM">SEM - Semelle Orthopédique (120€)</SelectItem>
                      <SelectItem value="ORT">ORT - Orthèse Plantaire (85€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Quantité</Label>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="h-10 w-10 p-0"
                      >
                        <MinusCircle className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                        className="text-center"
                        min="1"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(quantity + 1)}
                        className="h-10 w-10 p-0"
                      >
                        <PlusCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>TVA (%)</Label>
                    <Select value={tvaRate.toString()} onValueChange={(value) => setTvaRate(Number.parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">0% (Exonéré)</SelectItem>
                        <SelectItem value="5.5">5.5% (Taux réduit)</SelectItem>
                        <SelectItem value="10">10% (Taux intermédiaire)</SelectItem>
                        <SelectItem value="20">20% (Taux normal)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    const result = calculatePodologyPrice()
                    // Afficher le résultat dans une notification
                    const notification = document.createElement("div")
                    notification.className =
                      "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-lg shadow-xl z-50 animate-slide-in max-w-sm"
                    notification.innerHTML = `
                      <div class="space-y-2">
                        <div class="font-bold">Calcul effectué !</div>
                        <div class="text-sm">
                          <div>HT: ${result.subtotal.toFixed(2)}€</div>
                          <div>TVA: ${result.tvaAmount.toFixed(2)}€</div>
                          <div class="font-bold">Total: ${result.total.toFixed(2)}€</div>
                        </div>
                      </div>
                    `
                    document.body.appendChild(notification)
                    setTimeout(() => notification.remove(), 5000)
                  }}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  <Calculator className="h-4 w-4 mr-2" />
                  Calculer le prix
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-green-800">Tarifs de référence NGAP</CardTitle>
                <CardDescription className="text-green-600">
                  Nomenclature Générale des Actes Professionnels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(ngapTarifs).map(([code, price]) => (
                    <div key={code} className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                      <div>
                        <div className="font-semibold text-gray-900">{code}</div>
                        <div className="text-sm text-gray-600">
                          {code === "AMK" && "Acte de Masso-Kinésithérapie"}
                          {code === "AMC" && "Acte Complexe"}
                          {code === "AMS" && "Acte Simple"}
                          {code === "POD" && "Consultation Podologique"}
                          {code === "SEM" && "Semelle Orthopédique"}
                          {code === "ORT" && "Orthèse Plantaire"}
                        </div>
                      </div>
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                        {price.toFixed(2)}€
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Convertisseur */}
        <TabsContent value="converter">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 bg-gradient-to-br from-white to-slate-50 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ruler className="h-5 w-5 text-purple-500" />
                  Convertisseur Pouces ↔ Centimètres
                </CardTitle>
                <CardDescription>Conversion précise pour les mesures podologiques</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pouces (")</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={inches}
                      onChange={(e) => handleInchesChange(e.target.value)}
                      className="text-lg"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Centimètres (cm)</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={centimeters}
                      onChange={(e) => handleCentimetersChange(e.target.value)}
                      className="text-lg"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setInches("")
                      setCentimeters("")
                    }}
                    className="flex-1"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Effacer
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-purple-800">Conversions rapides</CardTitle>
                <CardDescription className="text-purple-600">Valeurs couramment utilisées</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {quickConversions.map((conversion, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setInches(conversion.inches.toString())
                        setCentimeters(conversion.cm.toString())
                      }}
                    >
                      <div className="font-semibold text-gray-900">{conversion.inches}"</div>
                      <div className="text-gray-500">↔</div>
                      <div className="font-semibold text-gray-900">{conversion.cm} cm</div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
                  <div className="text-sm text-purple-800">
                    <div className="font-semibold mb-2">Formules de conversion :</div>
                    <div>• Pouces → cm : pouces × 2.54</div>
                    <div>• cm → Pouces : cm ÷ 2.54</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Historique */}
        <TabsContent value="history">
          <Card className="border-0 bg-gradient-to-br from-white to-slate-50 shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-blue-500" />
                    Historique des calculs
                  </CardTitle>
                  <CardDescription>{history.length} calcul(s) enregistré(s)</CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={clearHistory}
                  className="text-red-600 hover:bg-red-50 bg-transparent"
                >
                  <Delete className="h-4 w-4 mr-2" />
                  Effacer tout
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun calcul dans l'historique</p>
                  <p className="text-sm">Effectuez des calculs pour voir l'historique ici</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1">
                        <div className="font-mono text-sm text-gray-600">{entry.expression}</div>
                        <div className="font-semibold text-gray-900">{entry.result}</div>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={`mb-1 ${
                            entry.type === "standard"
                              ? "bg-blue-100 text-blue-800"
                              : entry.type === "podology"
                                ? "bg-green-100 text-green-800"
                                : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {entry.type === "standard"
                            ? "Standard"
                            : entry.type === "podology"
                              ? "Podologie"
                              : "Conversion"}
                        </Badge>
                        <div className="text-xs text-gray-500">{entry.timestamp.toLocaleString("fr-FR")}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
