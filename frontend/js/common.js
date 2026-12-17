// Funciones compartidas por todas las páginas

const ETIQUETAS = {
  pendiente: 'Pendiente',
  en_preparacion: 'En Preparación',
  listo: 'Listo para Servir'
};

function obtenerSesion() {
  try { return JSON.parse(localStorage.getItem('sesion')); } catch { return null; }
}

// Si no hay sesión o el rol no coincide, vuelve al login
function requerirSesion(rolEsperado) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.user.rol !== rolEsperado) {
    window.location.href = '/index.html';
    return null;
  }
  return sesion;
}

function cerrarSesion() {
  localStorage.removeItem('sesion');
  window.location.href = '/index.html';
}

// Evita inyectar HTML desde los datos del pedido
function escapar(texto) {
  const d = document.createElement('div');
  d.textContent = texto;
  return d.innerHTML;
}

function mostrarToast(mensaje, tipo = 'ok') {
  let cont = document.getElementById('toasts');
  if (!cont) {
    cont = document.createElement('div');
    cont.id = 'toasts';
    document.body.appendChild(cont);
  }
  const t = document.createElement('div');
  t.className = 'toast ' + (tipo === 'ok' ? '' : tipo);
  t.textContent = mensaje;
  cont.appendChild(t);
  setTimeout(() => t.remove(), 5000);
}

// Conecta el socket enviando el token; si el token no sirve, cierra sesión
function conectarSocket(sesion) {
  const socket = io({ auth: { token: sesion.token } });
  socket.on('connect_error', (err) => {
    if (err.message === 'No autorizado') cerrarSesion();
  });
  return socket;
}

function horaCorta(fechaISO) {
  return new Date(fechaISO).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}
