const sesion = requerirSesion('mozo');
const socket = conectarSocket(sesion);

const MENU = ['Hamburguesa', 'Ensalada César', 'Lomo Saltado', 'Pizza Margarita', 'Papas Fritas', 'Refresco', 'Limonada'];
const NUM_MESAS = 10;

const carrito = {};          // { 'Hamburguesa': 2, ... }
const pedidos = new Map();   // id -> pedido

document.getElementById('nombreUsuario').textContent = sesion.user.nombre;
document.getElementById('salir').addEventListener('click', cerrarSesion);

// Cambia solo la apariencia y recuerda la preferencia al volver a esta página.
const botonTema = document.getElementById('toggleTema');
function aplicarTemaOscuro(oscuro) {
  document.body.classList.toggle('tema-oscuro', oscuro);
  botonTema.textContent = oscuro ? 'Modo claro' : 'Modo oscuro';
  botonTema.setAttribute('aria-pressed', String(oscuro));
}

aplicarTemaOscuro(localStorage.getItem('tema-mozo') === 'oscuro');
botonTema.addEventListener('click', () => {
  const oscuro = !document.body.classList.contains('tema-oscuro');
  aplicarTemaOscuro(oscuro);
  localStorage.setItem('tema-mozo', oscuro ? 'oscuro' : 'claro');
});

// ---- Selector de mesas ----
const selMesa = document.getElementById('mesa');
for (let i = 1; i <= NUM_MESAS; i++) {
  selMesa.insertAdjacentHTML('beforeend', `<option value="${i}">Mesa ${i}</option>`);
}

// ---- Menú de platos con cantidades ----
const menuDiv = document.getElementById('menu');
MENU.forEach(plato => {
  carrito[plato] = 0;
  const fila = document.createElement('div');
  fila.className = 'plato';
  fila.innerHTML = `<span>${escapar(plato)}</span>
    <div class="qty">
      <button type="button" data-op="-1">−</button>
      <strong data-cant>0</strong>
      <button type="button" data-op="1">+</button>
    </div>`;
  fila.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      carrito[plato] = Math.max(0, carrito[plato] + Number(btn.dataset.op));
      fila.querySelector('[data-cant]').textContent = carrito[plato];
    });
  });
  menuDiv.appendChild(fila);
});

function limpiarCarrito() {
  MENU.forEach(p => carrito[p] = 0);
  menuDiv.querySelectorAll('[data-cant]').forEach(el => el.textContent = '0');
}

// ---- Enviar pedido por Socket.IO ----
document.getElementById('confirmar').addEventListener('click', () => {
  const items = MENU.filter(p => carrito[p] > 0).map(p => ({ nombre: p, cantidad: carrito[p] }));
  if (items.length === 0) return mostrarToast('Agrega al menos un plato', 'error');

  socket.emit('pedido:nuevo', { mesa: Number(selMesa.value), items }, (res) => {
    if (res.ok) {
      mostrarToast('Pedido enviado a cocina', 'info');
      limpiarCarrito();
    } else {
      mostrarToast(res.error, 'error');
    }
  });
});

// ---- Pintar la lista de pedidos ----
function pintar() {
  const cont = document.getElementById('pedidos');
  const lista = [...pedidos.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (lista.length === 0) {
    cont.innerHTML = '<p class="vacio">Aún no hay pedidos.</p>';
    return;
  }
  cont.innerHTML = lista.map(p => `
    <div class="pedido ${p.estado}">
      <h3>Mesa ${p.mesa} <span class="badge ${p.estado}">${ETIQUETAS[p.estado]}</span></h3>
      <div class="meta">Enviado a las ${horaCorta(p.createdAt)}</div>
      <ul>${p.items.map(i => `<li>${i.cantidad} × ${escapar(i.nombre)}</li>`).join('')}</ul>
    </div>`).join('');
}

// ---- Eventos que llegan del servidor ----
function actualizarConexion(estaConectado) {
  const estado = document.getElementById('conexion');
  estado.textContent = estaConectado ? 'En línea' : 'Desconectado';
  estado.classList.toggle('en-linea', estaConectado);
  estado.classList.toggle('desconectado', !estaConectado);
}

socket.on('connect', () => actualizarConexion(true));
socket.on('disconnect', () => actualizarConexion(false));

socket.on('pedidos:iniciales', (lista) => {
  pedidos.clear();
  lista.forEach(p => pedidos.set(p._id, p));
  pintar();
});

socket.on('pedido:actualizado', (p) => {
  pedidos.set(p._id, p);
  pintar();
});

// Notificación en tiempo real cuando el cocinero termina el pedido
socket.on('pedido:listo', (p) => {
  mostrarToast(`Pedido de la Mesa ${p.mesa} listo para servir`);
});
