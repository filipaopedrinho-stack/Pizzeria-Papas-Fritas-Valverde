const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Genera un token con los datos básicos del usuario
function crearToken(user) {
  return jwt.sign(
    { id: user._id, nombre: user.nombre, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
}

// POST /api/auth/register -> crea un usuario (mozo o cocinero)
router.post('/register', async (req, res) => {
  try {
    const { nombre, usuario, password, rol } = req.body;
    if (!nombre || !usuario || !password || !['mozo', 'cocinero'].includes(rol)) {
      return res.status(400).json({ error: 'Completa todos los campos y elige un rol válido' });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres' });
    }
    const existe = await User.findOne({ usuario: usuario.toLowerCase() });
    if (existe) return res.status(409).json({ error: 'Ese usuario ya existe' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ nombre, usuario, password: hash, rol });
    res.status(201).json({ token: crearToken(user), user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// POST /api/auth/login -> valida credenciales y devuelve token + rol
router.post('/login', async (req, res) => {
  try {
    const { usuario, password } = req.body;
    const user = await User.findOne({ usuario: (usuario || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    res.json({ token: crearToken(user), user: { id: user._id, nombre: user.nombre, rol: user.rol } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

module.exports = router;
