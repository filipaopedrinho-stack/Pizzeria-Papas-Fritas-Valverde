// Crea usuarios de prueba: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const usuarios = [
  { nombre: 'Mozo Demo', usuario: 'mozo1', password: '1234', rol: 'mozo' },
  { nombre: 'Mozo Dos', usuario: 'mozo2', password: '1234', rol: 'mozo' },
  { nombre: 'Cocinero Demo', usuario: 'cocinero1', password: '1234', rol: 'cocinero' }
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const u of usuarios) {
    const existe = await User.findOne({ usuario: u.usuario });
    if (existe) { console.log(`Ya existe: ${u.usuario}`); continue; }
    await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
    console.log(`Creado: ${u.usuario} / ${u.password} (${u.rol})`);
  }
  await mongoose.disconnect();
})();
