import { api, esDemo } from './api.js';
import { contar } from './carrito.js';
import { html, pintar } from './html.js';
import { cerrarSesion, usuarioActual } from './sesion.js';

export const CATEGORIAS = { perecederos: 'Del campo', ropa: 'Ropa y calzado', otros: 'Artesanías y hogar' };

const pagina = location.pathname.split('/').pop() || 'index.html';
const actual = (ruta) => (pagina === ruta ? html`aria-current="page"` : '');

const icono = (trazo) => html`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo}</svg>`;
const ICONOS = {
  carrito: icono(html`<path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>`),
  buscar: icono(html`<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>`),
};

const cabecera = () => {
  const usuario = usuarioActual();
  const buscado = new URLSearchParams(location.search).get('buscar') ?? '';
  return html`
    <a class="saltar" href="#contenido">Saltar al contenido</a>
    <div class="cabecera__barra">
      <a class="marca" href="index.html"><img src="img/marca/icono.png" alt="" width="40" height="40">Mercados México</a>
      <form class="buscador" action="index.html" role="search">
        <label class="oculto" for="buscar">Buscar productos</label>
        <input id="buscar" name="buscar" type="search" placeholder="Encuentra lo que buscas" value="${buscado}" autocomplete="off">
        <button aria-label="Buscar">${ICONOS.buscar}</button>
      </form>
      <nav class="menu" aria-label="Principal">
        <a href="nosotros.html" ${actual('nosotros.html')}>Nosotros</a>
        ${usuario?.admin && html`<a href="admin.html" ${actual('admin.html')}>Administrar</a>`}
        ${usuario
          ? html`<button type="button" class="enlace" data-salir title="${usuario.correo}">Salir</button>`
          : html`<a href="ingresar.html" ${actual('ingresar.html')}>Ingresar</a>`}
        <a class="menu__carrito" href="carrito.html" ${actual('carrito.html')} aria-label="Carrito">${ICONOS.carrito}<span class="insignia" data-contador></span></a>
      </nav>
    </div>`;
};

const pie = () => html`
  <div class="pie__contenido">
    <p><strong>Mercados México</strong><br>Proyecto final de Desarrollo de Aplicaciones Web, UADY.</p>
    <nav aria-label="Pie de página">
      <a href="nosotros.html">Nosotros</a>
      <a href="privacidad.html">Aviso de privacidad</a>
      <a href="https://github.com/IFEE09/Desarrollo-de-aplicaciones-web-UADY">Código en GitHub</a>
    </nav>
  </div>
  ${esDemo && html`<p class="pie__nota">Tienda de demostración: no se cobra ni se envía nada.</p>`}`;

const pintarContador = () => {
  const total = contar();
  const insignia = document.querySelector('[data-contador]');
  insignia.textContent = total || '';
  insignia.parentElement.setAttribute('aria-label', `Carrito, ${total} ${total === 1 ? 'producto' : 'productos'}`);
};

export const aviso = (mensaje, tipo = 'bien') => {
  const zona = document.querySelector('#avisos');
  const elemento = document.createElement('p');
  elemento.className = `aviso aviso--${tipo}`;
  elemento.textContent = mensaje;
  zona.replaceChildren(elemento);
  setTimeout(() => elemento.remove(), 4000);
};

export const foto = (producto) => (producto.imagen
  ? html`<img src="${producto.imagen}" alt="" width="150" height="180" loading="lazy">`
  : html`<span class="sin-foto" aria-hidden="true">${producto.nombre.charAt(0)}</span>`);

/** Muestra los errores junto a cada campo y lleva el foco al primero. */
export const mostrarErrores = (formulario, campos) => {
  let primero;
  formulario.querySelectorAll('[data-error]').forEach((lugar) => {
    const campo = formulario.elements[lugar.dataset.error];
    const mensaje = campos[lugar.dataset.error] ?? '';
    lugar.textContent = mensaje;
    if (!mensaje) {
      campo.removeAttribute('aria-invalid');
      return;
    }
    campo.setAttribute('aria-invalid', 'true');
    primero ??= campo;
  });
  primero?.focus();
  return Boolean(primero);
};

/** Bloquea el botón mientras se envía, para que un doble clic no mande dos veces. */
export const enviando = async (formulario, tarea) => {
  const boton = formulario.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await tarea();
  } catch (error) {
    if (!mostrarErrores(formulario, error.campos ?? {})) aviso(error.message, 'mal');
  } finally {
    boton.disabled = false;
  }
};

pintar(document.querySelector('.cabecera'), cabecera());
pintar(document.querySelector('.pie'), pie());
pintarContador();
document.addEventListener('carrito', pintarContador);
window.addEventListener('storage', pintarContador);
document.querySelector('[data-salir]')?.addEventListener('click', async () => {
  await api.salir().catch(() => {}); // Aunque el servidor no responda, aquí la sesión se cierra.
  cerrarSesion();
  location.href = 'index.html';
});
