# Challenge 10 — Peticiones a una API

**Nombre:** Sergio Gómez
**Universidad Autónoma de Occidente - Cali**
**Materia:** Desarrollo de Software para Plataformas Móviles

App en Ionic React con dos pestañas que consumen APIs REST con **axios**:

- **Giphy:** busca GIF en la API de Giphy, muestra los que están en tendencia, carga más resultados y guarda favoritos en el teléfono.
- **Publicaciones (CRUD):** usa los cuatro métodos HTTP de la clase 10 (GET, POST, PUT y DELETE) sobre una API de pruebas.

Demo: https://challenge-10--portafoliodesarrollomovil.netlify.app

API usada: JSONPlaceholder (`https://jsonplaceholder.typicode.com`). Es una API pública de pruebas: responde a todos los métodos, pero no guarda los cambios de verdad. Por eso la app también actualiza su lista local después de cada respuesta.

## Pestaña Giphy

- **GET** `/v1/gifs/trending`: al abrir la app muestra los 12 GIF del momento.
- **GET** `/v1/gifs/search?q=...`: el buscador pide los GIF del texto escrito (botón Buscar o tecla Enter). "Cargar más" pide los siguientes con `offset`.
- **Favoritos:** el corazón guarda el GIF en el teléfono (localStorage) y el botón Favoritos los muestra aunque no haya internet.
- Si Giphy falla (sin conexión, clave inválida, límite de peticiones), sale el mensaje y el botón Reintentar.
- Cumple lo que pide la clase 11: cuenta y app en Giphy, un campo de texto para buscar, los GIF mostrados en pantalla, la clave en variables de entorno y axios para llamar a la API.
- La clave de Giphy va en variables de entorno: `.env.production` (`.env.example` muestra el formato) (`VITE_GIPHY_KEY`). Las claves de Giphy para web son públicas y se limitan desde el panel de Giphy.

## Pestaña Publicaciones: qué hace cada método

- **GET** `/posts` y `/users`: al abrir la app se cargan 12 publicaciones y sus autores. `GET /posts/{id}/comments` carga los comentarios de una publicación con el botón Comentarios. Hay un indicador de carga, un mensaje de error con botón Reintentar y recarga al deslizar o con el botón Recargar.
- **POST** `/posts`: el botón + abre un formulario (autor, título y contenido) y envía la publicación nueva. La API responde 201 y la publicación aparece arriba en la lista.
- **PUT** `/posts/{id}`: el botón Editar abre el mismo formulario con los datos actuales y envía el cambio. La API responde 200 y la tarjeta se actualiza.
- **DELETE** `/posts/{id}`: el botón Borrar pide confirmación y envía la petición. La API responde 200 y la publicación sale de la lista.

Cada acción muestra un aviso con el método, la ruta y el código de respuesta (por ejemplo `PUT /posts/1 -> 200 OK`).

## Cómo está hecho

- `src/services/api.js`: una sola instancia de axios con la URL base y 10 s de espera máxima. Un interceptor convierte los fallos (sin conexión, tiempo agotado, error del servidor) en mensajes claros. Aquí están las funciones `getPosts`, `getUsers`, `getComments`, `createPost`, `updatePost` y `deletePost`.
- `src/pages/PostsPage.jsx`: lista, estados de carga y error, y las acciones.
- `src/components/PostForm.jsx`: formulario de crear y editar, con validación de mínimo 3 letras.
- Las publicaciones creadas en la app no existen en el servidor (la API siempre responde con el mismo id), así que llevan un id propio y editarlas o borrarlas solo cambia la lista local.

## Lo que se probó

Se probó en Chrome con las APIs reales, en tamaño de teléfono. Giphy: tendencias, búsqueda, cargar más (12 a 24 GIF) y favoritos guardados. Publicaciones: la carga inicial, los comentarios de una publicación, crear (201), editar (200) y borrar (200), cada uno con su aviso.

| Captura | Qué muestra |
|---|---|
| `capturas/07-giphy-tendencias.jpg` | Giphy: GIF en tendencia |
| `capturas/08-giphy-busqueda.jpg` | Giphy: resultados de la búsqueda "gato" |
| `capturas/09-giphy-favoritos.jpg` | Giphy: favoritos guardados |
| `capturas/01-get-lista.jpg` | GET: lista de publicaciones |
| `capturas/02-get-comentarios.jpg` | GET: comentarios de una publicación |
| `capturas/03-post-crear.jpg` | POST: publicación creada, respuesta 201 |
| `capturas/04-put-editar.jpg` | PUT: título editado, respuesta 200 |
| `capturas/05-delete-confirmar.jpg` | DELETE: confirmación |
| `capturas/06-delete-resultado.jpg` | DELETE: publicación borrada, respuesta 200 |

## Cómo correrla

```
npm install
npm run dev
```
