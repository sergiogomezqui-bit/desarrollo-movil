import { LocalNotifications } from '@capacitor/local-notifications'

let nextId = 1

// Notificacion local. Devuelve false si el dispositivo no la pudo mostrar (el aviso igual se ve dentro de la app).
export async function notify(title, body) {
  try {
    const perm = await LocalNotifications.requestPermissions()
    if (perm.display !== 'granted') return false
    await LocalNotifications.schedule({
      notifications: [{ id: nextId++, title, body, schedule: { at: new Date(Date.now() + 300) } }],
    })
    return true
  } catch {
    return false
  }
}
