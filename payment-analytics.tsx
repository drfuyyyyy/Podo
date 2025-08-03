"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import {
  Euro,
  TrendingUp,
  CreditCard,
  Banknote,
  PiggyBank,
  Plus,
  Calendar,
  BarChart3,
  Target,
  Wallet,
} from "lucide-react"
import { storage, type Payment } from "@/lib/storage"

export default function PaymentAnalytics() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [stats, setStats] = useState<any>({})
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false)
  const [newPayment, setNewPayment] = useState({
    patientId: "",
    appointmentId: "",
    amount: 0,
    method: "cash" as const,
    description: "",
  })

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = () => {
    const data = storage.getData()
    setPayments(data.payments)
    setStats(storage.getPaymentStats())
  }

  const handleAddPayment = () => {
    if (newPayment.amount > 0) {
      storage.addPayment({
        ...newPayment,
        date: new Date(),
      })
      loadPayments()
      setIsAddPaymentOpen(false)
      setNewPayment({
        patientId: "",
        appointmentId: "",
        amount: 0,
        method: "cash",
        description: "",
      })

      // Notification de succès
      const notification = document.createElement("div")
      notification.className =
        "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          <span class="font-medium">Paiement enregistré avec succès !</span>
        </div>
      `
      document.body.appendChild(notification)

      setTimeout(() => {
        notification.remove()
      }, 3000)
    }
  }

  const paymentMethodIcons = {
    cash: Banknote,
    card: CreditCard,
    check: PiggyBank,
    transfer: Wallet,
    online: CreditCard,
  }

  const paymentMethodLabels = {
    cash: "Espèces",
    card: "Carte bancaire",
    check: "Chèque",
    transfer: "Virement",
    online: "Paiement en ligne",
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-green-900 bg-clip-text text-transparent">
            Analytics Financiers
          </h1>
          <p className="text-xl text-gray-600 mt-2">Suivi des paiements et analyses de revenus</p>
        </div>
        <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Paiement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enregistrer un paiement</DialogTitle>
              <DialogDescription>Ajouter un nouveau paiement au système</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Montant (€)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newPayment.amount || ""}
                  onChange={(e) => setNewPayment({ ...newPayment, amount: Number.parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label>Méthode de paiement</Label>
                <Select
                  value={newPayment.method}
                  onValueChange={(value: any) => setNewPayment({ ...newPayment, method: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Espèces</SelectItem>
                    <SelectItem value="card">Carte bancaire</SelectItem>
                    <SelectItem value="check">Chèque</SelectItem>
                    <SelectItem value="transfer">Virement</SelectItem>
                    <SelectItem value="online">Paiement en ligne</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Description</Label>
                <Input
                  value={newPayment.description}
                  onChange={(e) => setNewPayment({ ...newPayment, description: e.target.value })}
                  placeholder="Description du paiement"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddPaymentOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleAddPayment} className="bg-green-500 hover:bg-green-600">
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-green-50 to-emerald-50 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Chiffre d'Affaires Total</p>
                <p className="text-3xl font-bold text-green-900">{stats.totalRevenue?.toFixed(2) || 0}€</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <Euro className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Moyenne par Séance</p>
                <p className="text-3xl font-bold text-blue-900">{stats.averageSession?.toFixed(2) || 0}€</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                <Target className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-50 to-pink-50 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">CA Mensuel</p>
                <p className="text-3xl font-bold text-purple-900">{stats.monthlyRevenue?.toFixed(2) || 0}€</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-50 to-red-50 shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Nombre de Paiements</p>
                <p className="text-3xl font-bold text-orange-900">{payments.length}</p>
              </div>
              <div className="h-12 w-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Méthodes de paiement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-blue-500" />
              Répartition des Paiements
            </CardTitle>
            <CardDescription>Méthodes de paiement utilisées</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.paymentMethods || {}).map(([method, count]: [string, any]) => {
                const Icon = paymentMethodIcons[method as keyof typeof paymentMethodIcons]
                const percentage = ((count / payments.length) * 100).toFixed(1)

                return (
                  <div key={method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Icon className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{paymentMethodLabels[method as keyof typeof paymentMethodLabels]}</p>
                        <p className="text-sm text-gray-600">{count} paiement(s)</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-white">
                      {percentage}%
                    </Badge>
                  </div>
                )
              })}

              {Object.keys(stats.paymentMethods || {}).length === 0 && (
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Aucun paiement enregistré</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Paiements récents */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Paiements Récents
            </CardTitle>
            <CardDescription>Dernières transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentPayments?.map((payment: Payment) => {
                const Icon = paymentMethodIcons[payment.method]

                return (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Icon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{payment.description || "Paiement"}</p>
                        <p className="text-sm text-gray-600">
                          {payment.date.toLocaleDateString("fr-FR")} • {paymentMethodLabels[payment.method]}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{payment.amount.toFixed(2)}€</p>
                    </div>
                  </div>
                )
              }) || []}

              {(!stats.recentPayments || stats.recentPayments.length === 0) && (
                <div className="text-center py-8">
                  <Euro className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Aucun paiement récent</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Objectifs et projections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-purple-500" />
            Objectifs et Projections
          </CardTitle>
          <CardDescription>Analyse de performance et objectifs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-2">Objectif Mensuel</h3>
              <p className="text-3xl font-bold text-blue-600 mb-2">2000€</p>
              <div className="w-full bg-blue-200 rounded-full h-3 mb-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((stats.monthlyRevenue / 2000) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-sm text-blue-700">{((stats.monthlyRevenue / 2000) * 100).toFixed(1)}% atteint</p>
            </div>

            <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-green-900 mb-2">Projection Annuelle</h3>
              <p className="text-3xl font-bold text-green-600 mb-2">{(stats.monthlyRevenue * 12).toFixed(0)}€</p>
              <p className="text-sm text-green-700">Basé sur le CA mensuel actuel</p>
            </div>

            <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-purple-900 mb-2">Croissance</h3>
              <p className="text-3xl font-bold text-purple-600 mb-2">+15%</p>
              <p className="text-sm text-purple-700">Évolution par rapport au mois dernier</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
