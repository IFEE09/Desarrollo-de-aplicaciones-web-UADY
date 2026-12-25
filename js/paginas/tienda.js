import { api } from '../api.js';
import { agregar, cantidadDe, depurar, MAXIMO } from '../carrito.js';
import { html, pintar } from '../html.js';
import { aviso, CATEGORIAS, foto } from '../interfaz.js';
import { dinero, precioFinal } from '../precios.js';

const ORDENES = {
  destacados: () => 0,
  menor: (a, b) => precioFinal(a) - precioFinal(b),
  mayor: (a, b) => precioFinal(b) - precioFinal(a),
};

const lista = document.querySelector('#productos');
const cuenta = document.querySelector('#cuenta');
const filtros = document.querySelector('#filtros');
const orden = document.querySelector('#orden');
const buscador = document.querySelector('#buscar');
const parametros = new URLSearchParams(location.search);
let categoria = parametros.get('categoria') in CATEGORIAS ? parametros.get('categoria') : '';
let productos = [];

/** Sin acentos ni mayúsculas: «cafe» encuentra «Café». */
const simplificar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const visibles = () => {
  const palabras = simplificar(buscador.value).split(/\s+/);
  return productos
    .filter((producto) => !categoria || producto.categoria === categoria)
    .filter(({ nombre, descripcion }) => palabras.every((palabra) => simplificar(`${nombre} ${descripcion}`).includes(palabra)))
    .sort(ORDENES[orden.value]);
};

const tarjeta = (producto) => html`
  <li class="tarjeta">
    <div class="tarjeta__foto">
      ${foto(producto)}
      ${producto.descuento > 0 && html`<span class="descuento">−${producto.descuento} %</span>`}
    </div>
    <h3>${producto.nombre}</h3>
    <p class="tarjeta__texto">${producto.descripcion}</p>
    <p class="precio">
      <strong>${dinero(precioFinal(producto))}</strong>
      ${producto.descuento > 0 && html`<span class="oculto">Antes</span> <s>${dinero(producto.precio)}</s>`}
    </p>
    <button class="boton" type="button" data-agregar="${producto.id}">Agregar<span class="oculto"> ${producto.nombre} al carrito</span></button>
  </li>`;

const mostrar = () => {
  const resultado = visibles();
  pintar(lista, resultado.map(tarjeta));
  cuenta.textContent = resultado.length === 1 ? '1 producto' : `${resultado.length} productos`;
  document.querySelector('#vacio').hidden = resultado.length > 0;
  filtros.querySelectorAll('button').forEach((boton) => boton.setAttribute('aria-pressed', boton.value === categoria));

  const direccion = new URLSearchParams();
  if (categoria) direccion.set('categoria', categoria);
  if (buscador.value.trim()) direccion.set('buscar', buscador.value.trim());
  history.replaceState(null, '', direccion.size ? `?${direccion}` : location.pathname);
};

const irAProductos = () => document.querySelector('#catalogo').scrollIntoView();

pintar(filtros, [['', 'Todo'], ...Object.entries(CATEGORIAS)].map(([valor, nombre]) => html`<button type="button" value="${valor}">${nombre}</button>`));

filtros.addEventListener('click', ({ target }) => {
  const boton = target.closest('button');
  if (!boton) return;
  categoria = boton.value;
  mostrar();
});
document.querySelectorAll('[data-categoria]').forEach((enlace) => enlace.addEventListener('click', (evento) => {
  evento.preventDefault();
  categoria = enlace.dataset.categoria;
  mostrar();
  irAProductos();
}));
orden.addEventListener('change', mostrar);
buscador.addEventListener('input', mostrar);
buscador.form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  irAProductos();
});
document.querySelector('#limpiar').addEventListener('click', () => {
  categoria = '';
  buscador.value = '';
  mostrar();
});
lista.addEventListener('click', ({ target }) => {
  const boton = target.closest('[data-agregar]');
  if (!boton) return;
  const producto = productos.find(({ id }) => id === Number(boton.dataset.agregar));
  if (cantidadDe(producto.id) >= MAXIMO) {
    aviso(`Máximo ${MAXIMO} piezas por producto.`, 'mal');
    return;
  }
  agregar(producto.id);
  aviso(`${producto.nombre} está en tu carrito.`);
});

try {
  productos = await api.productos();
  depurar(productos);
  mostrar();
  if (parametros.size) irAProductos();
} catch (error) {
  cuenta.textContent = error.message;
}
