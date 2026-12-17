const mongoose = require('mongoose');

// Cada pedido pertenece a una mesa y a un mozo, y tiene un estado
const orderSchema = new mongoose.Schema({
  mesa: { type: Number, required: true, min: 1 },
  items: [{
    nombre: { type: String, required: true },
    cantidad: { type: Number, required: true, min: 1 }
  }],
  estado: {
    type: String,
    enum: ['pendiente', 'en_preparacion', 'listo'],
    default: 'pendiente'
  },
  mozo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mozoNombre: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
