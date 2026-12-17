require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const Order = require('./models/Order');
const authRoutes = require('./routes/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

// El mismo servidor entrega el frontend (evita problemas de CORS al desplegar)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Autenticación de sockets ----------
// El cliente envía su token JWT al conectarse: io({ auth: { token } })
io.use((socket, next) => {
  try {
    const payload = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    socket.user = payload; // { id, nombre, rol }
    next();
  } catch (err) {
    next(new Error('No autorizado'));
  }
});

// Salas: todos los cocineros comparten "cocineros"; cada mozo tiene su sala "mozo:<id>"
const salaMozo = (id) => `mozo:${id}`;

io.on('connection', async (socket) => {
  const { id, nombre, rol } = socket.user;
  console.log(`🔌 Conectado: ${nombre} (${rol})`);

  if (rol === 'cocinero') {
    socket.join('cocineros');
    // Al entrar, el cocinero recibe los pedidos aún no terminados
    const pedidos = await Order.find({ estado: { $ne: 'listo' } }).sort({ createdAt: 1 });
    socket.emit('pedidos:iniciales', pedidos);
  } else {
    socket.join(salaMozo(id));
    // El mozo recibe sus pedidos recientes
    const pedidos = await Order.find({ mozo: id }).sort({ createdAt: -1 }).limit(30);
    socket.emit('pedidos:iniciales', pedidos);
  }

  // MOZO -> SERVIDOR: crear un pedido nuevo
  socket.on('pedido:nuevo', async (data, ack) => {
    try {
      if (rol !== 'mozo') throw new Error('Solo el mozo puede crear pedidos');
      const mesa = Number(data.mesa);
      const items = (data.items || []).filter(i => i.nombre && i.cantidad > 0);
      if (!mesa || items.length === 0) throw new Error('Pedido incompleto');

      const pedido = await Order.create({ mesa, items, mozo: id, mozoNombre: nombre });

      io.to('cocineros').emit('pedido:nuevo', pedido);          // llega al dashboard del cocinero
      io.to(salaMozo(id)).emit('pedido:actualizado', pedido);   // el mozo lo ve en su lista
      if (typeof ack === 'function') ack({ ok: true });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: err.message });
    }
  });

  // COCINERO -> SERVIDOR: cambiar el estado de un pedido
  socket.on('pedido:cambiar-estado', async ({ id: pedidoId, estado }, ack) => {
    try {
      if (rol !== 'cocinero') throw new Error('Solo el cocinero puede cambiar estados');
      if (!['en_preparacion', 'listo'].includes(estado)) throw new Error('Estado inválido');

      const pedido = await Order.findByIdAndUpdate(pedidoId, { estado }, { new: true });
      if (!pedido) throw new Error('Pedido no encontrado');

      io.to('cocineros').emit('pedido:actualizado', pedido);
      io.to(salaMozo(pedido.mozo)).emit('pedido:actualizado', pedido);

      // Notificación solo al mozo que tomó el pedido
      if (estado === 'listo') {
        io.to(salaMozo(pedido.mozo)).emit('pedido:listo', pedido);
      }
      if (typeof ack === 'function') ack({ ok: true });
    } catch (err) {
      if (typeof ack === 'function') ack({ ok: false, error: err.message });
    }
  });

  socket.on('disconnect', () => console.log(`❌ Desconectado: ${nombre}`));
});

// ---------- Arranque ----------
const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB conectado');
    server.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('Error al conectar con MongoDB:', err.message);
    process.exit(1);
  });
