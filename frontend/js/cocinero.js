const sesion = requerirSesion('cocinero');
const socket = conectarSocket(sesion);

const pedidos = new Map(); // id -> pedido (solo los que aún no están listos)

document.getElementById('nombreUsuario').textContent = sesion.user.nombre;
document.getElementById('salir').addEventListener('click', cerrarSesion);

// Pide al servidor cambiar el estado de un pedido
function cambiarEstado(id, estado) {
  socket.emit('pedido:cambiar-estado', { id, estado }, (res) => {
    if (!res.ok) mostrarToast(res.error, 'error');
  });
}

function tarjeta(p) {
  const boton = p.estado === 'pendiente'
    ? `<button class="warn" data-id="${p._id}" data-estado="en_preparacion" type="button">Aceptar / En preparación</button>`
    : `<button class="ok" data-id="${p._id}" data-estado="listo" type="button">Listo para servir</button>`;
  return `
    <div class="pedido ${p.estado}">
      <h3>Mesa ${p.mesa} <span class="badge ${p.estado}">${ETIQUETAS[p.estado]}</span></h3>
      <div class="meta">Mozo: ${escapar(p.mozoNombre)} · ${horaCorta(p.createdAt)}</div>
      <ul>${p.items.map(i => `<li>${i.cantidad} × ${escapar(i.nombre)}</li>`).join('')}</ul>
      <div class="acciones">${boton}</div>
    </div>`;
}

function pintar() {
  const lista = [...pedidos.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const pend = lista.filter(p => p.estado === 'pendiente');
  const prep = lista.filter(p => p.estado === 'en_preparacion');
  document.getElementById('cPend').textContent = pend.length;
  document.getElementById('cPrep').textContent = prep.length;
  document.getElementById('colPend').innerHTML = pend.map(tarjeta).join('') || '<p class="vacio">Sin pedidos pendientes</p>';
  document.getElementById('colPrep').innerHTML = prep.map(tarjeta).join('') || '<p class="vacio">Nada en preparación</p>';
}

// Un solo listener para todos los botones (delegación de eventos)
document.querySelector('main').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-id]');
  if (btn) cambiarEstado(btn.dataset.id, btn.dataset.estado);
});

socket.on('connect', () => document.getElementById('conexion').textContent = 'En línea');
socket.on('disconnect', () => document.getElementById('conexion').textContent = 'Desconectado');

socket.on('pedidos:iniciales', (lista) => {
  pedidos.clear();
  lista.forEach(p => pedidos.set(p._id, p));
  pintar();
});

// Llega un pedido nuevo sin recargar la página
socket.on('pedido:nuevo', (p) => {
  pedidos.set(p._id, p);
  pintar();
  mostrarToast(`Nuevo pedido: Mesa ${p.mesa}`, 'info');
});

socket.on('pedido:actualizado', (p) => {
  if (p.estado === 'listo') pedidos.delete(p._id);
  else pedidos.set(p._id, p);
  pintar();
});
