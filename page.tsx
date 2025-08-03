"use client"

import type React from "react"

import { useState, useEffect, createContext, useContext } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Users,
  Calendar,
  CalculatorIcon,
  FileText,
  Bell,
  Activity,
  Stethoscope,
  Camera,
  Bot,
  ChevronLeft,
  ChevronRight,
  X,
  Target,
  Moon,
  Sun,
  Timer,
  Heart,
  Shield,
  Database,
  Home,
  Settings,
} from "lucide-react"

// Import des composants
import PatientManagement from "@/components/patient-management"
import AgendaView from "@/components/agenda-view"
import PaymentAnalytics from "@/components/payment-analytics"
import NotificationsCenter from "@/components/notifications-center"
import PathologyImages from "@/components/pathology-images"
import MrPodo from "@/components/mr-podo"
import DiagnosticAssistant from "@/components/diagnostic-assistant"
import TaskManager from "@/components/task-manager"
import CalculatorComponent from "@/components/calculator"
import { storage } from "@/lib/storage"

// Contexte pour les modes de travail
interface WorkModeContextType {
  mode: "normal" | "focus" | "silent"
  setMode: (mode: "normal" | "focus" | "silent") => void
  isTimerActive: boolean
  timerMinutes: number
  timeLeft: number
  startTimer: (minutes: number) => void
  stopTimer: () => void
}

const WorkModeContext = createContext<WorkModeContextType | null>(null)

export function useWorkMode() {
  const context = useContext(WorkModeContext)
  if (!context) {
    throw new Error("useWorkMode must be used within WorkModeProvider")
  }
  return context
}

function WorkModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<"normal" | "focus" | "silent">("normal")
  const [isTimerActive, setIsTimerActive] = useState(false)
  const [timerMinutes, setTimerMinutes] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            setIsTimerActive(false)
            // Notification de fin de session
            if (mode === "focus") {
              showNotification("Session de focus terminée !", "Prenez une pause de 5 minutes", "success")
            }
            return 0
          }
          return time - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerActive, timeLeft, mode])

  const startTimer = (minutes: number) => {
    setTimerMinutes(minutes)
    setTimeLeft(minutes * 60)
    setIsTimerActive(true)
  }

  const stopTimer = () => {
    setIsTimerActive(false)
    setTimeLeft(0)
  }

  const showNotification = (title: string, message: string, type: "success" | "info" | "warning" = "info") => {
    if (mode === "silent") return

    const notification = document.createElement("div")
    notification.className = `fixed top-4 right-4 bg-gradient-to-r ${
      type === "success"
        ? "from-green-500 to-emerald-500"
        : type === "warning"
          ? "from-orange-500 to-red-500"
          : "from-blue-500 to-purple-500"
    } text-white px-6 py-4 rounded-lg shadow-xl z-50 animate-slide-in max-w-sm`

    notification.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-2 h-2 bg-white rounded-full animate-pulse mt-2"></div>
        <div>
          <div class="font-semibold">${title}</div>
          <div class="text-sm opacity-90">${message}</div>
          ${isTimerActive ? `<div class="text-xs mt-1 opacity-75">⏱️ ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, "0")}</div>` : ""}
        </div>
      </div>
    `

    document.body.appendChild(notification)
    setTimeout(() => notification.remove(), 5000)
  }

  return (
    <WorkModeContext.Provider
      value={{
        mode,
        setMode,
        isTimerActive,
        timerMinutes,
        timeLeft,
        startTimer,
        stopTimer,
      }}
    >
      {children}
    </WorkModeContext.Provider>
  )
}

interface AppSidebarProps {
  currentView: string
  onNavigate: (view: string) => void
}

function AppSidebar({ currentView, onNavigate }: AppSidebarProps) {
  const { state, toggleSidebar } = useSidebar()
  const { mode, setMode, isTimerActive, timeLeft, startTimer, stopTimer } = useWorkMode()
  const [stats, setStats] = useState({ patients: 0, appointments: 0, notifications: 0 })

  useEffect(() => {
    const updateStats = () => {
      try {
        const data = storage.getData()
        setStats({
          patients: data.patients.length,
          appointments: data.appointments.filter((a) => a.status === "scheduled").length,
          notifications: data.notifications.filter((n) => !n.read).length,
        })
      } catch (error) {
        console.error("Erreur lors du chargement des stats:", error)
        setStats({ patients: 0, appointments: 0, notifications: 0 })
      }
    }

    updateStats()
    const interval = setInterval(updateStats, 5000) // Mise à jour toutes les 5 secondes
    return () => clearInterval(interval)
  }, [])

  const menuItems = [
    { id: "dashboard", label: "Tableau de bord", icon: Home, badge: 0 },
    { id: "patients", label: "Patients", icon: Users, badge: stats.patients },
    { id: "agenda", label: "Agenda", icon: Calendar, badge: stats.appointments },
    { id: "calculator", label: "Calculatrice", icon: CalculatorIcon, badge: 0 },
    { id: "analytics", label: "Paiements", icon: FileText, badge: 0 },
    { id: "notifications", label: "Notifications", icon: Bell, badge: stats.notifications },
    { id: "pathology", label: "Atlas", icon: Camera, badge: 0 },
    { id: "mrpodo", label: "MrPodo IA", icon: Bot, badge: 0 },
    { id: "diagnostic", label: "Diagnostic", icon: Stethoscope, badge: 0 },
    { id: "tasks", label: "Tâches", icon: Activity, badge: 0 },
    { id: "settings", label: "Paramètres", icon: Settings, badge: 0 },
  ]

  const workModes = [
    {
      id: "normal",
      label: "Normal",
      icon: Sun,
      color: "from-blue-500 to-cyan-500",
      description: "Mode standard avec toutes les notifications",
    },
    {
      id: "focus",
      label: "Focus",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      description: "Mode concentration avec timer Pomodoro",
    },
    {
      id: "silent",
      label: "Silencieux",
      icon: Moon,
      color: "from-slate-500 to-gray-600",
      description: "Mode silencieux sans notifications",
    },
  ]

  const handleModeChange = (newMode: "normal" | "focus" | "silent") => {
    setMode(newMode)

    // Notification de changement de mode
    const notification = document.createElement("div")
    notification.className =
      "fixed top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
    notification.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <span class="font-medium">Mode ${newMode === "focus" ? "Focus" : newMode === "silent" ? "Silencieux" : "Normal"} activé !</span>
      </div>
    `
    document.body.appendChild(notification)
    setTimeout(() => notification.remove(), 3000)
  }

  const handleNavigation = (viewId: string) => {
    onNavigate(viewId)

    // Notification de navigation
    const item = menuItems.find((item) => item.id === viewId)
    if (item) {
      const notification = document.createElement("div")
      notification.className =
        "fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-slide-in"
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          <span class="font-medium">${item.label} ouvert !</span>
        </div>
      `
      document.body.appendChild(notification)
      setTimeout(() => notification.remove(), 2000)
    }
  }

  return (
    <Sidebar
      className="border-r-0 bg-gradient-to-b from-slate-50 to-white shadow-xl"
      style={{
        transform: state === "collapsed" ? "translateX(-280px)" : "translateX(0)",
        transition: "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), width 0.4s ease",
        width: state === "collapsed" ? "0px" : "320px",
      }}
    >
      <SidebarHeader className="border-b bg-gradient-to-r from-blue-50 to-purple-50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur opacity-25"></div>
              <div className="relative p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                PodoAssist
              </h2>
              <p className="text-sm text-gray-600">Assistant Podologue Pro</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="hover:bg-white/50 transition-all duration-300"
          >
            {state === "collapsed" ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Modes de travail */}
        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Mode de travail</div>
          <div className="grid grid-cols-3 gap-1">
            {workModes.map((workMode) => {
              const Icon = workMode.icon
              const isActive = mode === workMode.id
              return (
                <Button
                  key={workMode.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleModeChange(workMode.id as any)}
                  className={`h-auto p-2 flex flex-col items-center gap-1 transition-all duration-300 ${
                    isActive
                      ? `bg-gradient-to-r ${workMode.color} text-white shadow-lg hover:shadow-xl`
                      : "hover:bg-white/50"
                  }`}
                  title={workMode.description}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{workMode.label}</span>
                </Button>
              )
            })}
          </div>

          {/* Timer pour le mode focus */}
          {mode === "focus" && (
            <div className="mt-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-purple-800">Timer Pomodoro</span>
                <Timer className="h-4 w-4 text-purple-600" />
              </div>
              {!isTimerActive ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    onClick={() => startTimer(25)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                  >
                    25min
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => startTimer(5)}
                    variant="outline"
                    className="border-purple-200 text-purple-700 hover:bg-purple-50"
                  >
                    5min
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-center text-lg font-mono text-purple-800">
                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                  </div>
                  <Button
                    size="sm"
                    onClick={stopTimer}
                    variant="outline"
                    className="w-full border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Arrêter
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto flex-shrink-0">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {menuItems.map((item, index) => {
                const Icon = item.icon
                const isActive = currentView === item.id
                return (
                  <SidebarMenuItem
                    key={item.id}
                    style={{
                      animationDelay: `${index * 0.1}s`,
                      animation: state === "expanded" ? "slideInFromLeft 0.5s ease-out forwards" : "none",
                    }}
                  >
                    <SidebarMenuButton
                      onClick={() => handleNavigation(item.id)}
                      className={`group relative overflow-hidden transition-all duration-300 hover:shadow-md rounded-lg mx-2 cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                          : "hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50"
                      }`}
                      data-active={isActive}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="relative">
                          <div
                            className={`absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-md blur opacity-0 group-hover:opacity-25 transition-opacity duration-300 ${isActive ? "opacity-25" : ""}`}
                          ></div>
                          <Icon
                            className={`relative h-5 w-5 transition-colors duration-300 ${
                              isActive ? "text-white" : "text-gray-600 group-hover:text-blue-600"
                            }`}
                          />
                        </div>
                        <span
                          className={`font-medium transition-colors duration-300 ${
                            isActive ? "text-white" : "text-gray-700 group-hover:text-gray-900"
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.badge && item.badge > 0 && (
                          <Badge
                            className={`ml-auto text-xs px-2 py-1 animate-pulse ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                            }`}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Statistiques rapides */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2">
            Statistiques
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="mx-3 p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">{stats.patients}</div>
                  <div className="text-xs text-green-700">Patients</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">{stats.appointments}</div>
                  <div className="text-xs text-blue-700">RDV</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-600">
                <Database className="h-3 w-3" />
                <span>Données synchronisées</span>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t bg-gradient-to-r from-slate-50 to-gray-50 p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-blue-200">
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold">
              Dr
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Dr. Podologue</p>
            <p className="text-xs text-gray-500 truncate">Professionnel de santé</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-2 h-2 rounded-full ${
                mode === "normal" ? "bg-green-500" : mode === "focus" ? "bg-purple-500 animate-pulse" : "bg-gray-500"
              }`}
            ></div>
            <span className="text-xs text-gray-500 capitalize">{mode}</span>
          </div>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

// Composant Dashboard
function DashboardContent({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    monthlyRevenue: 0,
    pendingTasks: 0,
  })

  useEffect(() => {
    try {
      const data = storage.getData()
      const today = new Date().toISOString().split("T")[0]
      const todayAppointments = data.appointments.filter((apt) => apt.date === today).length

      setStats({
        totalPatients: data.patients.length,
        todayAppointments,
        monthlyRevenue: storage.getPaymentStats().monthlyRevenue,
        pendingTasks: data.tasks?.length || 0,
      })
    } catch (error) {
      console.error("Erreur lors du chargement des stats:", error)
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord PodoAssist IA</h1>
          <p className="text-gray-600">Gestion podologique intelligente • Conforme aux normes françaises</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <Bot className="h-3 w-3 mr-1" />
            IA Avancée
          </Badge>
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">🇫🇷 Conforme France</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-blue-500"
          onClick={() => onNavigate("patients")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Patients Total</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalPatients}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div
          className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-green-500"
          onClick={() => onNavigate("agenda")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">RDV Aujourd'hui</p>
              <p className="text-3xl font-bold text-gray-900">{stats.todayAppointments}</p>
            </div>
            <Calendar className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div
          className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-purple-500"
          onClick={() => onNavigate("analytics")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">CA Mensuel</p>
              <p className="text-3xl font-bold text-gray-900">{stats.monthlyRevenue}€</p>
            </div>
            <FileText className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div
          className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-orange-500"
          onClick={() => onNavigate("tasks")}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tâches</p>
              <p className="text-3xl font-bold text-gray-900">{stats.pendingTasks}</p>
            </div>
            <Activity className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Bot className="h-5 w-5 text-purple-500" />
            Assistant IA Podologique
          </h3>
          <p className="text-gray-600 mb-4">Diagnostic intelligent et recommandations personnalisées</p>
          <div className="flex gap-4">
            <Button
              onClick={() => onNavigate("diagnostic")}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Stethoscope className="h-4 w-4 mr-2" />
              Nouveau Diagnostic
            </Button>
            <Button onClick={() => onNavigate("pathology")} variant="outline" className="flex-1">
              <Camera className="h-4 w-4 mr-2" />
              Atlas Pathologique
            </Button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-blue-500" />
            MrPodo Assistant
          </h3>
          <p className="text-gray-600 mb-4">Assistant virtuel spécialisé en podologie</p>
          <Button
            onClick={() => onNavigate("mrpodo")}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
          >
            <Bot className="h-4 w-4 mr-2" />
            Consulter MrPodo
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function PodologueApp() {
  const [currentView, setCurrentView] = useState("dashboard")

  const renderCurrentView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardContent onNavigate={setCurrentView} />
      case "patients":
        return <PatientManagement onNavigate={setCurrentView} />
      case "agenda":
        return <AgendaView onNavigate={setCurrentView} />
      case "calculator":
        return <CalculatorComponent />
      case "analytics":
        return <PaymentAnalytics />
      case "notifications":
        return <NotificationsCenter />
      case "pathology":
        return <PathologyImages />
      case "mrpodo":
        return <MrPodo onNavigate={setCurrentView} />
      case "diagnostic":
        return <DiagnosticAssistant onNavigate={setCurrentView} />
      case "tasks":
        return <TaskManager />
      case "settings":
        return (
          <div className="p-8 text-center">
            <h2 className="text-2xl font-bold">Paramètres</h2>
            <p className="text-gray-600 mt-2">Section en développement</p>
          </div>
        )
      default:
        return <DashboardContent onNavigate={setCurrentView} />
    }
  }

  return (
    <WorkModeProvider>
      <SidebarProvider defaultOpen={true}>
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
          <AppSidebar currentView={currentView} onNavigate={setCurrentView} />
          <SidebarInset className="flex-1">
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
              <div className="flex items-center gap-4 px-6 py-4">
                <SidebarTrigger className="hover:bg-gray-100 transition-colors duration-200" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-600">Application en ligne • Données sauvegardées</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <Shield className="h-3 w-3 mr-1" />
                    RGPD Conforme
                  </Badge>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <Heart className="h-3 w-3 mr-1" />
                    Normes Podologiques
                  </Badge>
                </div>
              </div>
            </header>
            <main className="flex-1 p-6">{renderCurrentView()}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </WorkModeProvider>
  )
}
