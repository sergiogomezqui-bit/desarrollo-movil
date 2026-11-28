# Challenge 8 — Mapa con sensores

**Nombre:** Sergio Gómez
**Universidad Autónoma de Occidente - Cali**
**Materia:** Desarrollo de Software para Plataformas Móviles

App en Ionic React con un mapa (Leaflet + OpenStreetMap) que graba recorridos con el GPS y usa varios sensores del teléfono, como pide el Challenge 8.

Demo: https://challenge-8--portafoliodesarrollomovil.netlify.app

## Qué hace cada sensor

| Idea del challenge | Cómo quedó |
|---|---|
| Revisar si hay internet | Chip "Con internet / Sin internet" (Capacitor Network). La dirección y los lugares solo se piden con internet; si se pierde la conexión sale un aviso. |
| Detectar si el teléfono se mueve | El recorrido cuenta un punto nuevo solo si hubo al menos 8 m de desplazamiento; el chip muestra "En movimiento" o "Quieto". Con "Inicio y parada automáticos" el recorrido empieza al detectar 25 m de movimiento y se detiene tras 2 minutos quieto. |
| Guardar el recorrido en un JSON | Cada recorrido se guarda en `recorridos.json` con Capacitor Filesystem. |
| Historial por día | Pestaña Historial: recorridos agrupados por día, con distancia total, mapa de la ruta y fotos de ese día. |
| Foto con la ubicación como marca de agua | Cámara de Capacitor; sobre la foto se dibujan latitud, longitud, fecha y dirección. |
| Vibrar al empezar | Haptics al iniciar el recorrido. |
| Parar con batería baja | Con 20 % o menos y sin cargar, el recorrido se guarda y se detiene (Capacitor Device). |
| Notificaciones inteligentes | Avisos locales por mucho tiempo sin moverse (60 s), sin conexión y movimiento rápido (más de 8 m/s). También se ven dentro de la app. |
| Lugares cercanos | Pestaña Lugares: restaurantes, cafés, farmacias, bancos y supermercados cerca, ordenados por distancia (OpenStreetMap Nominatim). Si se define `VITE_OPENCAGE_KEY`, la dirección se pide a OpenCage. |

## Lo que se probó

En Chrome, con un GPS simulado en una ruta de Cali, la batería simulada y los eventos reales de conexión:

- Recorrido de 627 m con 24 puntos, distancia y tiempo en vivo, dirección real de la zona.
- Aviso de movimiento rápido (43 km/h), aviso de 60 s sin moverse y aviso de sin conexión.
- Con la batería simulada en 15 % el recorrido se guardó solo y se detuvo.
- Foto con marca de agua (latitud, longitud, fecha y dirección) y aparece en el historial del día.
- Historial por día con la ruta dibujada; borrar un recorrido.
- Lugares cercanos con datos reales de OpenStreetMap.

La cámara se probó con una imagen de prueba; en el celular usa la cámara real. La vibración y las notificaciones del sistema solo se ven en el teléfono; en el navegador los avisos aparecen dentro de la app.

| Captura | Qué muestra |
|---|---|
| `capturas/01-recorrido-y-avisos.jpg` | Mapa, distancia, estado y avisos |
| `capturas/02-historial.jpg` | Historial por día con la ruta y la foto |
| `capturas/03-foto-con-ubicacion.jpg` | Foto con la ubicación como marca de agua |
| `capturas/04-lugares-cercanos.jpg` | Lugares cercanos por distancia |

## Estructura

```
src/
├── helpers/     distancia, formato y reglas del seguimiento
├── services/    storage (JSON), notify, places
├── hooks/       useTracking, usePhoto, TrackingContext
├── components/  TrackMap
├── routes/      AppRoutes (pestañas)
└── pages/       MapPage, HistoryPage, PlacesPage
```

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

No necesita claves. `.env.example` explica la clave opcional de OpenCage.

## Despliegue

Netlify, con `netlify.toml` y `_redirects`. Cada rama se publica como `<rama>--portafoliodesarrollomovil.netlify.app`.
