"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Calendar, Users, AlertTriangle, CheckCircle, X, Clock, Euro } from "lucide-react"
import { storage, type Notification } from "@/lib/storage"

interface NotificationsCenterProps {
  onNavigate?: (view: string) => void
}

export default function NotificationsCenter({ onNavigate }: NotificationsCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<"all" | "unread" | "high">("all")

  useEffect(() => {
    loadNotifications()

    // Vérifier les notifications toutes les minutes
    const interval = setInterval(loadNotifications, 60000)
    return () => clearInterval(interval)
  }, [])

  const loadNotifications = () => {
    const data = storage.getData()
    setNotifications(data.notifications.sort((a, b) => b.date.getTime() - a.date.getTime()))
  }

  const markAsRead = (notificationId: string) => {
    const data = storage.getData()
    const notification = data.notifications.find((n) => n.id === notificationId)
    if (notification) {
      notification.read = true
      storage.saveData(data)
      loadNotifications()
    }
  }

  const deleteNotification = (notificationId: string) => {
    const data = storage.getData()
    data.notifications = data.notifications.filter((n) => n.id !== notificationId)
    storage.saveData(data)
    loadNotifications()
  }

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.read
    if (filter === "high") return notification.priority === "high"
    return true
  })

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "reminder":
        return Bell
      case "followup":
        return Users
      case "payment":
        return Euro
      case "urgent":
        return AlertTriangle
      default:
        return Bell
    }
  }

  const getNotificationColor = (priority: string, read: boolean) => {
    if (read) return "bg-gray-50 border-gray-200"

    switch (priority) {
      case "high":
        return "bg-red-50 border-red-200"
      case "medium":
        return "bg-yellow-50 border-yellow-200"
      case "low":
        return "bg-blue-50 border-blue-200"
      default:
        return "bg-gray-50 border-gray-200"
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length
  const highPriorityCount = notifications.filter((n) => n.priority === "high" && !n.read).length

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-red-900 bg-clip-text text-transparent">
            Centre de Notifications
          </h1>
          <p className="text-xl text-gray-600 mt-2">Rappels automatiques et alertes intelligentes</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2">
            <Bell className="h-4 w-4 mr-2" />
            {unreadCount} Non lues
          </Badge>
          {highPriorityCount > 0 && (
            <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 animate-pulse">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {highPriorityCount} Urgentes
            </Badge>
          )}
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Filtrer :</span>
            <div className="flex gap-2">
              <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
                Toutes ({notifications.length})
              </Button>
              <Button
                variant={filter === "unread" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("unread")}
              >
                Non lues ({unreadCount})
              </Button>
              <Button
                variant={filter === "high" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("high")}
                className={highPriorityCount > 0 ? "animate-pulse" : ""}
              >
                Urgentes ({highPriorityCount})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des notifications */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {filter === "unread" ? "Toutes les notifications sont lues !" : "Aucune notification"}
              </h3>
              <p className="text-gray-600">
                {filter === "unread"
                  ? "Excellent ! Vous êtes à jour avec toutes vos notifications."
                  : "Aucune notification ne correspond aux critères sélectionnés."}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => {
            const Icon = getNotificationIcon(notification.type)

            return (
              <Card
                key={notification.id}
                className={`transition-all duration-300 hover:shadow-lg ${getNotificationColor(notification.priority, notification.read)}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-full ${
                        notification.priority === "high"
                          ? "bg-red-100"
                          : notification.priority === "medium"
                            ? "bg-yellow-100"
                            : "bg-blue-100"
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 ${
                          notification.priority === "high"
                            ? "text-red-600"
                            : notification.priority === "medium"
                              ? "text-yellow-600"
                              : "text-blue-600"
                        }`}
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`font-semibold ${!notification.read ? "text-gray-900" : "text-gray-600"}`}>
                          {notification.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={
                              notification.priority === "high"
                                ? "border-red-200 text-red-700"
                                : notification.priority === "medium"
                                  ? "border-yellow-200 text-yellow-700"
                                  : "border-blue-200 text-blue-700"
                            }
                          >
                            {notification.priority === "high"
                              ? "Urgent"
                              : notification.priority === "medium"
                                ? "Important"
                                : "Info"}
                          </Badge>
                          {!notification.read && <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>}
                        </div>
                      </div>

                      <p className={`mb-3 ${!notification.read ? "text-gray-800" : "text-gray-600"}`}>
                        {notification.message}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="h-4 w-4" />
                          {notification.date.toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>

                        <div className="flex items-center gap-2">
                          {notification.patientId && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onNavigate && onNavigate("patients")}
                              className="bg-white/50 hover:bg-blue-50"
                            >
                              <Users className="h-3 w-3 mr-1" />
                              Voir Patient
                            </Button>
                          )}

                          {notification.appointmentId && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onNavigate && onNavigate("agenda")}
                              className="bg-white/50 hover:bg-green-50"
                            >
                              <Calendar className="h-3 w-3 mr-1" />
                              Voir RDV
                            </Button>
                          )}

                          {!notification.read && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markAsRead(notification.id)}
                              className="bg-white/50 hover:bg-green-50"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Marquer lu
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteNotification(notification.id)}
                            className="bg-white/50 hover:bg-red-50 text-red-600 border-red-200"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Paramètres de notifications */}
      <Card className="border-0 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-500" />
            Système de Rappels Intelligent
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-white/50 rounded-xl">
              <Calendar className="h-8 w-8 mx-auto mb-3 text-blue-500" />
              <h4 className="font-semibold text-gray-900 mb-2">Rappels RDV</h4>
              <p className="text-sm text-gray-600">Notifications automatiques 24h avant chaque rendez-vous confirmé</p>
            </div>

            <div className="text-center p-4 bg-white/50 rounded-xl">
              <Users className="h-8 w-8 mx-auto mb-3 text-green-500" />
              <h4 className="font-semibold text-gray-900 mb-2">Suivi Patients</h4>
              <p className="text-sm text-gray-600">Alertes pour les patients sans RDV depuis plus de 30 jours</p>
            </div>

            <div className="text-center p-4 bg-white/50 rounded-xl">
              <AlertTriangle className="h-8 w-8 mx-auto mb-3 text-orange-500" />
              <h4 className="font-semibold text-gray-900 mb-2">Alertes Urgentes</h4>
              <p className="text-sm text-gray-600">
                Notifications prioritaires pour les cas nécessitant une attention immédiate
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
