let modoRegistro = false;

const $ = (id) => document.getElementById(id);

// Si ya hay sesión, ir directo a su panel
const previa = obtenerSesion();
if (previa) irAlPanel(previa.user.rol);

function irAlPanel(rol) {
  window.location.href = rol === 'mozo' ? '/mozo.html' : '/cocinero.html';
}

function cambiarModo(registro) {
  modoRegistro = registro;
  $('tabLogin').classList.toggle('activo', !registro);
  $('tabRegistro').classList.toggle('activo', registro);
  $('campoNombre').style.display = registro ? 'block' : 'none';
  $('campoRol').style.display = registro ? 'block' : 'none';
  $('enviar').textContent = registro ? 'Crear cuenta' : 'Ingresar';
}

$('tabLogin').addEventListener('click', () => cambiarModo(false));
$('tabRegistro').addEventListener('click', () => cambiarModo(true));

$('togglePassword').addEventListener('click', () => {
  const password = $('password');
  const mostrar = password.type === 'password';
  password.type = mostrar ? 'text' : 'password';
  $('togglePassword').setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
  $('togglePassword').setAttribute('aria-pressed', String(mostrar));
});

$('enviar').addEventListener('click', async () => {
  const body = { usuario: $('usuario').value.trim(), password: $('password').value };
  if (modoRegistro) {
    body.nombre = $('nombre').value.trim();
    body.rol = $('rol').value;
  }
  try {
    const res = await fetch(modoRegistro ? '/api/auth/register' : '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) return mostrarToast(data.error || 'Error', 'error');
    localStorage.setItem('sesion', JSON.stringify(data));
    irAlPanel(data.user.rol);
  } catch {
    mostrarToast('No se pudo conectar con el servidor', 'error');
  }
});

[$('usuario'), $('password')].forEach(el =>
  el.addEventListener('keydown', e => { if (e.key === 'Enter') $('enviar').click(); })
);
