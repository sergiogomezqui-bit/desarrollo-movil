# Parcial 3 — Alerta Campus

**Nombre:** Sergio Gómez
**Universidad Autónoma de Occidente - Cali**
**Materia:** Desarrollo de Software para Plataformas Móviles

App móvil para reportar puntos del campus que necesitan atención (sendero bloqueado, zona inundada, luminaria dañada). Cada reporte guarda la ubicación del dispositivo, una lectura del acelerómetro y el clima y la elevación del punto.

Demo: https://parcial-3-sergio-gomez--portafoliodesarrollomovil.netlify.app

Hecha con Ionic React, Capacitor (geolocalización y acelerómetro), Leaflet, Supabase (Auth y Postgres con RLS) y la API de Open-Meteo.

## Qué cumple del enunciado

1. **Login, registro y mapa.** Pantallas de ingreso y registro con Supabase Auth. Al entrar se ve un mapa de Leaflet que carga los reportes de Supabase con un marcador por cada uno. Al tocar un marcador salen la categoría, la descripción, la fecha y la temperatura guardada (también humedad y elevación). **Ubicarme** pide la ubicación del dispositivo, centra el mapa, pone un marcador temporal y consulta el clima de ese punto; cada vez que se toca se consulta de nuevo.
2. **Crear un reporte en tres pasos.** (1) Ubicación: usa las coordenadas de Ubicarme. (2) Movimiento: **Capturar movimiento** muestra x, y, z en vivo durante 3 segundos, guarda la última muestra válida y detiene la escucha. (3) Hallazgo: categoría (Obstáculo, Infraestructura u Otro) y descripción breve.
3. **API externa.** Open-Meteo `forecast` con `current=temperature_2m,relative_humidity_2m` y `elevation` para las coordenadas del dispositivo. Se muestran temperatura en °C, humedad en % y elevación en m.
4. **Persistencia.** La tabla `reportes` guarda id, created_at, user_id, categoria, descripcion, latitud, longitud, accel_x, accel_y, accel_z, elevation, temperatura_c y humedad_pct. El botón Guardar solo se habilita con los tres pasos completos; la base de datos también exige todos los campos. Tras guardar sale una confirmación y el marcador aparece en el mapa. Al reabrir la app, los reportes se cargan de nuevo desde Supabase.
5. **Errores.** Si se niega la ubicación, falla el clima o falla el guardado, sale un mensaje con **Reintentar**.
6. **Diseño propio.** Paleta verde y arena, tarjetas y botones redondeados, hoja inferior para el reporte y marcadores por categoría, sin el aspecto por defecto de Ionic.

## Lo que se probó

En Chrome, con la sesión real de Supabase, el clima real de Open-Meteo y un GPS y un acelerómetro simulados (en el navegador no hay sensores):

- Registro e ingreso; sin sesión solo se ven login y registro.
- Ubicarme: 3.37952, -76.54453, 28.1 °C, 68 %, 985 m.
- Reporte completo guardado en Supabase y marcador nuevo en el mapa.
- Al recargar la página el reporte se carga desde Supabase y su marcador muestra los datos guardados.
- Las lecturas x, y, z se detienen a los 3 segundos aunque el sensor siga enviando datos.
- Ubicación negada, clima caído y guardado caído muestran el mensaje y se recuperan con Reintentar.

El acelerómetro real y el permiso de ubicación del teléfono solo se ven en un celular.

| Captura | Qué muestra |
|---|---|
| `capturas/01-registro.jpg` | Pantalla de registro |
| `capturas/02-reporte-acelerometro.jpg` | Paso 2: lectura x, y, z durante 3 segundos |
| `capturas/03-reporte-completo.jpg` | Los tres pasos completos antes de guardar |
| `capturas/04-reporte-guardado.jpg` | Confirmación y marcador en el mapa |
| `capturas/05-marcador-detalle.jpg` | Detalle del marcador cargado desde Supabase |
| `capturas/06-error-clima-reintentar.jpg` | Error del clima con Reintentar |
| `capturas/07-error-guardado-reintentar.jpg` | Error al guardar con Reintentar guardado |

## Base de datos

`supabase/schema.sql` crea la tabla `reportes` con RLS: cualquier usuario con sesión ve los reportes del campus en el mapa, y cada usuario solo puede crear reportes a su nombre. La clave publicable va en `.env.production` (es pública por diseño; la seguridad está en las políticas RLS) y la clave `secret` no está en ningún archivo.

## Estructura

```
src/
├── lib/         supabase.js
├── context/     AuthContext
├── hooks/       useLocate, useAccelerometer, useReports
├── services/    weather.js (Open-Meteo)
├── components/  AuthForm, ReportMap, ReportSheet
├── routes/      AppRoutes
└── pages/       Login, Register, MapPage
supabase/schema.sql
```

## Cómo ejecutarlo

1. Crear un proyecto en [supabase.com](https://supabase.com) y ejecutar `supabase/schema.sql` en el SQL Editor.
2. Copiar `.env.example` a `.env` con la URL y la clave publicable.
3. ```bash
   npm install
   npm run dev
   ```

## Despliegue

Netlify, con `netlify.toml` y `_redirects`. Cada rama se publica como `<rama>--portafoliodesarrollomovil.netlify.app`.
