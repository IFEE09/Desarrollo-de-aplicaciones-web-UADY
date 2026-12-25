import { api } from '../api.js';
import { cambiar, cantidadDe, depurar, MAXIMO, quitar, renglones, vaciar } from '../carrito.js';
import { html, pintar } from '../html.js';
import { aviso, foto } from '../interfaz.js';
import { dinero, precioFinal, totales } from '../precios.js';
import { usuarioActual } from '../sesion.js';

const zona = document.querySelector('#carrito');
let productos = [];

const renglon = ({ producto, cantidad }) => html`
  <li class="renglon">
    <div class="renglon__foto">${foto(producto)}</div>
    <div class="renglon__datos">
      <h2>${producto.nombre}</h2>
      <p>${dinero(precioFinal(producto))} c/u</p>
      <button class="enlace" type="button" data-quitar="${producto.id}">Quitar<span class="oculto"> ${producto.nombre}</span></button>
    </div>
    <div class="cantidad" role="group" aria-label="Cantidad de ${producto.nombre}">
      <button type="button" data-cambio="-1" data-id="${producto.id}" aria-label="Uno menos" ${cantidad === 1 && html`disabled`}>−</button>
      <output>${cantidad}</output>
      <button type="button" data-cambio="1" data-id="${producto.id}" aria-label="Uno más" ${cantidad === MAXIMO && html`disabled`}>+</button>
    </div>
    <strong class="renglon__total">${dinero(precioFinal(producto) * cantidad)}</strong>
  </li>`;

const mostrar = () => {
  const lista = renglones(productos);
  if (lista.length === 0) {
    pintar(zona, html`<div class="vacio"><p>Tu carrito está vacío.</p><a class="boton" href="index.html">Ver productos</a></div>`);
    return;
  }
  const { subtotal, ahorro, total } = totales(lista);
  pintar(zona, html`
    <ul class="renglones">${lista.map(renglon)}</ul>
    <aside class="resumen" aria-label="Resumen del pedido">
      <dl>
        <div><dt>Subtotal</dt><dd>${dinero(subtotal)}</dd></div>
        ${ahorro > 0 && html`<div class="resumen__ahorro"><dt>Descuentos</dt><dd>−${dinero(ahorro)}</dd></div>`}
        <div class="resumen__total"><dt>Total</dt><dd data-total>${dinero(total)}</dd></div>
      </dl>
      ${usuarioActual()
        ? html`<button class="boton" type="button" data-pedir>Hacer pedido</button>`
        : html`<a class="boton" href="ingresar.html?volver=carrito.html">Ingresar para pedir</a>`}
      <p class="nota">Pedido de demostración: no se cobra nada.</p>
    </aside>`);
};

const pedir = () => {
  const { total } = totales(renglones(productos));
  vaciar();
  pintar(zona, html`
    <div class="vacio" role="status">
      <h2 tabindex="-1">¡Gracias, ${usuarioActual().nombre}!</h2>
      <p>Tu pedido de prueba por <strong>${dinero(total)}</strong> quedó registrado. No se hizo ningún cobro.</p>
      <a class="boton" href="index.html">Seguir comprando</a>
    </div>`);
  zona.querySelector('h2').focus();
};

zona.addEventListener('click', ({ target }) => {
  const boton = target.closest('button');
  if (!boton) return;
  if ('pedir' in boton.dataset) {
    pedir();
    return;
  }
  const { quitar: aQuitar, cambio, id } = boton.dataset;
  if (aQuitar) {
    quitar(Number(aQuitar));
    aviso('Producto fuera del carrito.');
  } else {
    cambiar(Number(id), cantidadDe(id) + Number(cambio));
  }
  mostrar();
  // El botón se volvió a dibujar: el foco regresa a su sitio para quien usa teclado.
  zona.querySelector(`[data-cambio="${cambio}"][data-id="${id}"]:not(:disabled)`)?.focus();
});

try {
  productos = await api.productos();
  depurar(productos);
  mostrar();
} catch (error) {
  pintar(zona, html`<p class="vacio">${error.message}</p>`);
}
