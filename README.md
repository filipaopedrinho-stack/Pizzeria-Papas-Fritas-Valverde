# Gestión de Pedidos en Tiempo Real (Mozo ↔ Cocinero)

Evaluación Integral – Programación Web II (2026-20).
Stack: Node.js, Express, Socket.IO, MongoDB (Mongoose), HTML/CSS/JS.

## Estructura
```
backend/   -> servidor Express + Socket.IO + modelos MongoDB
frontend/  -> login, panel del mozo, dashboard del cocinero
```

## Ejecutar en local
1. Tener Node.js 18+ y MongoDB local o una cuenta en MongoDB Atlas.
2. `cd backend`
3. `npm install`
4. Copiar `.env.example` como `.env` y completar `MONGODB_URI` y `JWT_SECRET`.
5. (Opcional) `npm run seed` crea: `mozo1`, `mozo2`, `cocinero1` (clave `1234`).
6. `npm start` y abrir http://localhost:3000

## Probar el tiempo real
Abre dos ventanas (una normal y otra en incógnito):
- Ventana 1: ingresar como `mozo1` → crear un pedido.
- Ventana 2: ingresar como `cocinero1` → el pedido aparece solo; pulsar "Aceptar" y luego "Listo para servir".
- El mozo ve el cambio de estado y recibe una notificación.

## Eventos de Socket.IO
| Evento | Dirección | Descripción |
|---|---|---|
| `pedido:nuevo` | mozo → servidor → cocineros | Crea y reenvía un pedido |
| `pedido:cambiar-estado` | cocinero → servidor | En preparación / Listo |
| `pedido:actualizado` | servidor → mozo y cocineros | Estado actualizado |
| `pedido:listo` | servidor → mozo del pedido | Notificación de plato listo |

## Despliegue en Render
1. Subir el proyecto a GitHub.
2. En Render: New → Web Service → elegir el repo.
3. Root Directory: `backend` · Build: `npm install` · Start: `npm start`.
4. Variables de entorno: `MONGODB_URI`, `JWT_SECRET`.
5. En MongoDB Atlas → Network Access → permitir `0.0.0.0/0`.
