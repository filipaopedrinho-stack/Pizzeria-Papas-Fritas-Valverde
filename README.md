# Pizzería Papas Fritas: gestión de pedidos en tiempo real

Este proyecto es nuestra evaluación integral de Programación Web II (2026-20). Es una aplicación web para un restaurante donde el mozo toma los pedidos y la cocina los recibe al instante, sin recargar la página. Para lograrlo usamos Socket.IO, que mantiene una conexión abierta entre el servidor y las pantallas.

Aplicación en línea: https://pizzeria-papas-fritas-valverde.onrender.com

## Qué hace

- Hay dos tipos de usuario, mozo y cocinero, y cada uno ve una pantalla distinta.
- El mozo elige una mesa y los platos, y confirma el pedido.
- El pedido aparece de inmediato en el panel de cocina.
- El cocinero lo acepta (En preparación) y luego lo marca como Listo para servir.
- Cuando el pedido está listo, el mozo que lo tomó recibe un aviso en su pantalla.
- Los usuarios y los pedidos se guardan en MongoDB Atlas.

## Tecnologías

Node.js, Express, Socket.IO, MongoDB con Mongoose, y HTML, CSS y JavaScript en el frontend. Las contraseñas se guardan encriptadas con bcrypt y la sesión se maneja con un token JWT.

## Cómo está organizado

backend/    servidor Express, Socket.IO, modelos y rutas de login
frontend/   pantalla de login, panel del mozo y panel de cocina

## Cómo ejecutarlo en tu computadora

Necesitas tener Node.js 18 o superior y una base de datos en MongoDB Atlas.

1. Entra a la carpeta del servidor: `cd backend`
2. Instala las librerías: `npm install`
3. Copia el archivo `.env.example` como `.env` y completa dos datos:
   - `MONGODB_URI`: la cadena de conexión de tu base en Atlas, terminada en `/restaurante`.
   - `JWT_SECRET`: cualquier texto largo y difícil de adivinar.
4. (Opcional) Crea usuarios de prueba con `npm run seed`. Se crean `mozo1`, `mozo2` y `cocinero1`, todos con la clave `1234`.
5. Enciende el servidor con `npm start` y abre http://localhost:3000

## Cómo probar el tiempo real

Abre la aplicación en dos ventanas, una normal y otra en incógnito, para poder tener dos sesiones a la vez:

1. En la primera, entra como `mozo1` y crea un pedido.
2. En la segunda, entra como `cocinero1`. El pedido aparece solo.
3. Pulsa "Aceptar / En preparación" y luego "Listo para servir".
4. Vuelve a la ventana del mozo: verás el cambio de estado y el aviso de pedido listo.

Si usas el enlace en línea, ten en cuenta que el servicio gratuito de Render se duerme cuando nadie lo usa, así que la primera carga puede tardar hasta un minuto.

## Eventos de Socket.IO

| Evento | Quién lo envía | Para qué sirve |
| `pedido:nuevo` | Mozo | Crea el pedido y lo envía a la cocina |
| `pedido:cambiar-estado` | Cocinero | Cambia el pedido a En preparación o Listo |
| `pedido:actualizado` | Servidor | Refresca el pedido en las pantallas del mozo y la cocina |
| `pedido:listo` | Servidor | Avisa al mozo que su pedido está listo para servir |

## Despliegue en Render

1. Subimos el proyecto a GitHub.
2. En Render creamos un Web Service conectado al repositorio.
3. Configuración: Root Directory `backend`, Build Command `npm install`, Start Command `npm start`.
4. Agregamos las variables de entorno `MONGODB_URI` y `JWT_SECRET`.
5. En MongoDB Atlas, en Network Access, permitimos el acceso desde cualquier IP (`0.0.0.0/0`) para que Render pueda conectarse.

## Sobre el uso de IA

Parte del código base fue generado con ayuda de Claude y Copilot después lo revisamos, probamos y adaptamos al diseño de nuestra pizzería. El detalle de los prompts y la explicación del código está en el documento Word de la entrega.