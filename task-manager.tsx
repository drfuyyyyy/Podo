"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, Clock, AlertTriangle, Plus, Calendar, User, Package, FileText } from "lucide-react"

export default function TaskManager() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Préparer kit pour M. Dupont",
      description: "Soin ongle incarné - stériliser instruments spécialisés",
      category: "preparation",
      priority: "high",
      dueTime: "08:45",
      completed: false,
      patient: "M. Dupont",
    },
    {
      id: 2,
      title: "Commande désinfectant",
      description: "Stock faible - commander 5L désinfectant surfaces",
      category: "stock",
      priority: "medium",
      dueTime: "10:00",
      completed: false,
      patient: null,
    },
    {
      id: 3,
      title: "Facturation Mme Martin",
      description: "Établir facture séance du 15/01",
      category: "admin",
      priority: "medium",
      dueTime: "16:00",
      completed: true,
      patient: "Mme Martin",
    },
    {
      id: 4,
      title: "Rappel RDV Sophie Laurent",
      description: "Confirmer RDV de demain 14h",
      category: "communication",
      priority: "low",
      dueTime: "17:00",
      completed: false,
      patient: "Sophie Laurent",
    },
    {
      id: 5,
      title: "Stérilisation instruments",
      description: "Cycle complet après dernière consultation",
      category: "hygiene",
      priority: "high",
      dueTime: "18:00",
      completed: false,
      patient: null,
    },
  ])

  const categories = {
    preparation: { label: "Préparation", icon: Clock, color: "bg-blue-100 text-blue-800" },
    stock: { label: "Stock", icon: Package, color: "bg-orange-100 text-orange-800" },
    admin: { label: "Administration", icon: FileText, color: "bg-purple-100 text-purple-800" },
    communication: { label: "Communication", icon: User, color: "bg-green-100 text-green-800" },
    hygiene: { label: "Hygiène", icon: CheckCircle, color: "bg-red-100 text-red-800" },
  }

  const priorities = {
    high: { label: "Urgent", color: "bg-red-100 text-red-800 border-red-200" },
    medium: { label: "Moyen", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
    low: { label: "Faible", color: "bg-green-100 text-green-800 border-green-200" },
  }

  const toggleTask = (taskId: number) => {
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task)))
  }

  const pendingTasks = tasks.filter((task) => !task.completed)
  const completedTasks = tasks.filter((task) => task.completed)
  const urgentTasks = tasks.filter((task) => task.priority === "high" && !task.completed)

  const TaskCard = ({ task }: { task: any }) => (
    <Card className={`transition-all ${task.completed ? "opacity-60" : "hover:shadow-md"}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox checked={task.completed} onCheckedChange={() => toggleTask(task.id)} className="mt-1" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className={`font-medium ${task.completed ? "line-through text-gray-500" : ""}`}>{task.title}</h3>
              <div className="flex items-center gap-2">
                <Badge className={priorities[task.priority as keyof typeof priorities].color}>
                  {priorities[task.priority as keyof typeof priorities].label}
                </Badge>
                <span className="text-sm text-gray-500">{task.dueTime}</span>
              </div>
            </div>
            <p className={`text-sm text-gray-600 mb-2 ${task.completed ? "line-through" : ""}`}>{task.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={categories[task.category as keyof typeof categories].color}>
                  {categories[task.category as keyof typeof categories].label}
                </Badge>
                {task.patient && (
                  <Badge variant="secondary" className="text-xs">
                    {task.patient}
                  </Badge>
                )}
              </div>
              {task.priority === "high" && !task.completed && <AlertTriangle className="h-4 w-4 text-red-500" />}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestionnaire de Tâches</h1>
          <p className="text-gray-600">Organisation quotidienne du cabinet</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Tâche
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Nouvelle Tâche</DialogTitle>
              <DialogDescription>Ajouter une nouvelle tâche à votre planning</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="taskTitle">Titre</Label>
                <Input id="taskTitle" placeholder="Titre de la tâche" />
              </div>
              <div>
                <Label htmlFor="taskDescription">Description</Label>
                <Textarea id="taskDescription" placeholder="Description détaillée..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Catégorie</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="preparation">Préparation</SelectItem>
                      <SelectItem value="stock">Stock</SelectItem>
                      <SelectItem value="admin">Administration</SelectItem>
                      <SelectItem value="communication">Communication</SelectItem>
                      <SelectItem value="hygiene">Hygiène</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="priority">Priorité</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Priorité" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">Urgent</SelectItem>
                      <SelectItem value="medium">Moyen</SelectItem>
                      <SelectItem value="low">Faible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="dueTime">Heure limite</Label>
                <Input id="dueTime" type="time" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Créer la Tâche</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tâches Pending</p>
                <p className="text-2xl font-bold text-blue-600">{pendingTasks.length}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Urgentes</p>
                <p className="text-2xl font-bold text-red-600">{urgentTasks.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Terminées</p>
                <p className="text-2xl font-bold text-green-600">{completedTasks.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Taux Completion</p>
                <p className="text-2xl font-bold text-purple-600">
                  {Math.round((completedTasks.length / tasks.length) * 100)}%
                </p>
              </div>
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tâches urgentes */}
      {urgentTasks.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Tâches Urgentes
            </CardTitle>
            <CardDescription className="text-red-600">
              {urgentTasks.length} tâche(s) nécessitent une attention immédiate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {urgentTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Onglets des tâches */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">En Cours ({pendingTasks.length})</TabsTrigger>
          <TabsTrigger value="completed">Terminées ({completedTasks.length})</TabsTrigger>
          <TabsTrigger value="all">Toutes ({tasks.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingTasks.length > 0 ? (
            pendingTasks.map((task) => <TaskCard key={task.id} task={task} />)
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Toutes les tâches sont terminées !</h3>
                <p className="text-gray-600">Excellent travail, vous êtes à jour.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
