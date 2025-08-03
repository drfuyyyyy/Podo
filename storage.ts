export interface Patient {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  phone: string
  email: string
  address: string
  medicalHistory: string
  createdAt: string
  updatedAt: string
}

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  date: string
  time: string
  duration: number
  consultationType: string
  ngapCode: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  notes: string
  cost: number
  paid: boolean
  smsReminder: boolean
  emailReminder: boolean
}

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: "low" | "medium" | "high"
  dueDate: string
  createdAt: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: string
  read: boolean
  date: Date
  patientId?: string
  appointmentId?: string
  priority: string
}

export interface Diagnostic {
  id: string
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

export interface Payment {
  id: string
  patientId: string
  appointmentId: string
  amount: number
  method: "cash" | "card" | "check" | "transfer" | "online"
  date: Date
  description: string
}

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

export interface AppData {
  patients: Patient[]
  appointments: Appointment[]
  tasks: Task[]
  notifications: Notification[]
  diagnostics: Diagnostic[]
  pathologyImages: PathologyImage[]
  settings: {
    workMode: "normal" | "focus" | "silent"
    notifications: boolean
    autoSave: boolean
  }
}

class Storage {
  private readonly STORAGE_KEY = "podoassist-data"
  private readonly VERSION = "1.0.0"

  private getDefaultData(): AppData {
    return {
      patients: [],
      appointments: [],
      tasks: [],
      notifications: [],
      diagnostics: [],
      pathologyImages: [],
      settings: {
        workMode: "normal",
        notifications: true,
        autoSave: true,
      },
    }
  }

  private validateAndCleanData(data: any): AppData {
    const defaultData = this.getDefaultData()

    try {
      // Validation et nettoyage des patients
      const validPatients = (data.patients || []).filter((patient: any) => {
        return (
          patient &&
          typeof patient.id === "string" &&
          typeof patient.firstName === "string" &&
          typeof patient.lastName === "string" &&
          patient.firstName.length > 0 &&
          patient.lastName.length > 0
        )
      })

      // Validation des rendez-vous
      const validAppointments = (data.appointments || []).filter((appointment: any) => {
        return (
          appointment &&
          typeof appointment.id === "string" &&
          typeof appointment.patientId === "string" &&
          typeof appointment.date === "string" &&
          typeof appointment.time === "string"
        )
      })

      // Validation des tâches
      const validTasks = (data.tasks || []).filter((task: any) => {
        return task && typeof task.id === "string" && typeof task.title === "string"
      })

      // Validation des notifications
      const validNotifications = (data.notifications || []).filter((notification: any) => {
        return (
          notification &&
          typeof notification.id === "string" &&
          typeof notification.title === "string" &&
          typeof notification.message === "string"
        )
      })

      // Validation des diagnostics
      const validDiagnostics = (data.diagnostics || []).filter((diagnostic: any) => {
        return (
          diagnostic &&
          typeof diagnostic.id === "string" &&
          typeof diagnostic.patientId === "string" &&
          Array.isArray(diagnostic.symptoms)
        )
      })

      const validPathologyImages = (data.pathologyImages || []).filter((image: any) => {
        return (
          image &&
          typeof image.id === "string" &&
          typeof image.name === "string" &&
          typeof image.category === "string" &&
          typeof image.description === "string" &&
          typeof image.treatment === "string" &&
          typeof image.image === "string"
        )
      })

      return {
        patients: validPatients,
        appointments: validAppointments,
        tasks: validTasks,
        notifications: validNotifications,
        diagnostics: validDiagnostics,
        pathologyImages: validPathologyImages,
        settings: {
          workMode: data.settings?.workMode || defaultData.settings.workMode,
          notifications: data.settings?.notifications ?? defaultData.settings.notifications,
          autoSave: data.settings?.autoSave ?? defaultData.settings.autoSave,
        },
      }
    } catch (error) {
      console.error("Erreur lors de la validation des données:", error)
      return defaultData
    }
  }

  getData(): AppData {
    try {
      if (typeof window === "undefined") {
        return this.getDefaultData()
      }

      const stored = localStorage.getItem(this.STORAGE_KEY)
      if (!stored) {
        return this.getDefaultData()
      }

      const parsed = JSON.parse(stored)
      return this.validateAndCleanData(parsed)
    } catch (error) {
      console.error("Erreur lors de la lecture des données:", error)
      return this.getDefaultData()
    }
  }

  saveData(data: AppData): boolean {
    try {
      if (typeof window === "undefined") {
        return false
      }

      const cleanData = this.validateAndCleanData(data)
      const serialized = JSON.stringify({
        ...cleanData,
        version: this.VERSION,
        lastSaved: new Date().toISOString(),
      })

      localStorage.setItem(this.STORAGE_KEY, serialized)

      // Déclencher un événement pour notifier les autres composants
      window.dispatchEvent(new CustomEvent("dataSync"))

      return true
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)
      return false
    }
  }

  // Méthodes pour les patients
  addPatient(patient: Omit<Patient, "id" | "createdAt" | "updatedAt">): Patient {
    const data = this.getData()
    const newPatient: Patient = {
      ...patient,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    data.patients.push(newPatient)
    this.saveData(data)
    return newPatient
  }

  updatePatient(id: string, updates: Partial<Patient>): Patient | null {
    const data = this.getData()
    const index = data.patients.findIndex((p) => p.id === id)

    if (index === -1) return null

    data.patients[index] = {
      ...data.patients[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }

    this.saveData(data)
    return data.patients[index]
  }

  deletePatient(id: string): boolean {
    const data = this.getData()
    const initialLength = data.patients.length
    data.patients = data.patients.filter((p) => p.id !== id)

    if (data.patients.length < initialLength) {
      // Supprimer aussi les rendez-vous associés
      data.appointments = data.appointments.filter((a) => a.patientId !== id)
      // Supprimer les diagnostics associés
      data.diagnostics = data.diagnostics.filter((d) => d.patientId !== id)

      this.saveData(data)
      return true
    }

    return false
  }

  // Méthodes pour les rendez-vous
  addAppointment(appointment: Omit<Appointment, "id" | "createdAt">): Appointment {
    const data = this.getData()
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }

    data.appointments.push(newAppointment)
    this.saveData(data)
    return newAppointment
  }

  updateAppointment(id: string, updates: Partial<Appointment>): Appointment | null {
    const data = this.getData()
    const index = data.appointments.findIndex((a) => a.id === id)

    if (index === -1) return null

    data.appointments[index] = {
      ...data.appointments[index],
      ...updates,
    }

    this.saveData(data)
    return data.appointments[index]
  }

  deleteAppointment(id: string): boolean {
    const data = this.getData()
    const initialLength = data.appointments.length
    data.appointments = data.appointments.filter((a) => a.id !== id)

    if (data.appointments.length < initialLength) {
      this.saveData(data)
      return true
    }

    return false
  }

  // Méthodes pour les tâches
  addTask(task: Omit<Task, "id" | "createdAt">): Task {
    const data = this.getData()
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }

    data.tasks.push(newTask)
    this.saveData(data)
    return newTask
  }

  updateTask(id: string, updates: Partial<Task>): Task | null {
    const data = this.getData()
    const index = data.tasks.findIndex((t) => t.id === id)

    if (index === -1) return null

    data.tasks[index] = {
      ...data.tasks[index],
      ...updates,
    }

    this.saveData(data)
    return data.tasks[index]
  }

  deleteTask(id: string): boolean {
    const data = this.getData()
    const initialLength = data.tasks.length
    data.tasks = data.tasks.filter((t) => t.id !== id)

    if (data.tasks.length < initialLength) {
      this.saveData(data)
      return true
    }

    return false
  }

  // Méthodes pour les notifications
  addNotification(notification: Omit<Notification, "id" | "createdAt" | "read">): Notification {
    const data = this.getData()
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      read: false,
      date: new Date(),
      priority: "medium",
    }

    data.notifications.unshift(newNotification) // Ajouter au début
    // Garder seulement les 100 dernières notifications
    data.notifications = data.notifications.slice(0, 100)

    this.saveData(data)
    return newNotification
  }

  markNotificationAsRead(id: string): boolean {
    const data = this.getData()
    const notification = data.notifications.find((n) => n.id === id)

    if (notification) {
      notification.read = true
      this.saveData(data)
      return true
    }

    return false
  }

  // Méthodes pour les diagnostics
  addDiagnostic(diagnostic: Omit<Diagnostic, "id" | "createdAt">): Diagnostic {
    const data = this.getData()
    const newDiagnostic: Diagnostic = {
      ...diagnostic,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }

    data.diagnostics.push(newDiagnostic)
    this.saveData(data)
    return newDiagnostic
  }

  updateDiagnostic(id: string, updates: Partial<Diagnostic>): Diagnostic | null {
    const data = this.getData()
    const index = data.diagnostics.findIndex((d) => d.id === id)

    if (index === -1) return null

    data.diagnostics[index] = {
      ...data.diagnostics[index],
      ...updates,
    }

    this.saveData(data)
    return data.diagnostics[index]
  }

  deleteDiagnostic(id: string): boolean {
    const data = this.getData()
    const initialLength = data.diagnostics.length
    data.diagnostics = data.diagnostics.filter((d) => d.id !== id)

    if (data.diagnostics.length < initialLength) {
      this.saveData(data)
      return true
    }

    return false
  }

  // Statistiques
  getPaymentStats() {
    const data = this.getData()
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const recentPayments = data.appointments
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)

    const monthlyAppointments = data.appointments.filter((appointment) => {
      const appointmentDate = new Date(appointment.date)
      return (
        appointmentDate.getMonth() === currentMonth &&
        appointmentDate.getFullYear() === currentYear &&
        appointment.status === "completed"
      )
    })

    const totalRevenue = data.appointments.reduce((total, appointment) => total + (appointment.cost || 0), 0)
    const monthlyRevenue = monthlyAppointments.reduce((total, appointment) => total + (appointment.cost || 0), 0)
    const averageSession = data.appointments.length > 0 ? totalRevenue / data.appointments.length : 0

    const paymentMethods: { [key: string]: number } = {}
    data.appointments.forEach((appointment) => {
      const method = "cash" //appointment.paymentMethod || "cash"
      paymentMethods[method] = (paymentMethods[method] || 0) + 1
    })

    return {
      totalRevenue,
      averageSession,
      monthlyRevenue,
      paymentMethods,
      recentPayments,
    }
  }

  // Nettoyage et maintenance
  cleanup(): boolean {
    try {
      const data = this.getData()

      // Supprimer les anciennes notifications (plus de 30 jours)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      data.notifications = data.notifications.filter((notification) => {
        const notificationDate = new Date(notification.date)
        return notificationDate > thirtyDaysAgo
      })

      // Supprimer les tâches terminées anciennes (plus de 7 jours)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      data.tasks = data.tasks.filter((task) => {
        if (!task.completed) return true
        const taskDate = new Date(task.createdAt)
        return taskDate > sevenDaysAgo
      })

      this.saveData(data)
      return true
    } catch (error) {
      console.error("Erreur lors du nettoyage:", error)
      return false
    }
  }

  // Export/Import
  exportData(): string {
    const data = this.getData()
    return JSON.stringify(data, null, 2)
  }

  importData(jsonData: string): boolean {
    try {
      const parsed = JSON.parse(jsonData)
      const cleanData = this.validateAndCleanData(parsed)
      return this.saveData(cleanData)
    } catch (error) {
      console.error("Erreur lors de l'import:", error)
      return false
    }
  }

  // Réinitialisation
  reset(): boolean {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(this.STORAGE_KEY)
        window.dispatchEvent(new CustomEvent("dataSync"))
      }
      return true
    } catch (error) {
      console.error("Erreur lors de la réinitialisation:", error)
      return false
    }
  }
}

export const storage = new Storage()
