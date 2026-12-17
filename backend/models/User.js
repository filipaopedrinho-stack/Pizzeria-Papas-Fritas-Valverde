const mongoose = require('mongoose');

// Usuario del sistema: puede ser Mozo o Cocinero
const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  usuario: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true }, // se guarda hasheada con bcrypt
  rol: { type: String, enum: ['mozo', 'cocinero'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
