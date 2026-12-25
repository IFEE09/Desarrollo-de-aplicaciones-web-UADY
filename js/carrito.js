import { guardar, leer } from './almacen.js';

export const MAXIMO = 20;

/** Solo se guardan id y cantidad: nombre, foto y precio salen siempre del catálogo vigente. */
const cantidades = () => leer('carrito', {});

const actualizar = (nuevas) => {
  guardar('carrito', nuevas);
  document.dispatchEvent(new CustomEvent('carrito'));
};

export const cantidadDe = (id) => cantidades()[id] ?? 0;
export const contar = () => Object.values(cantidades()).reduce((suma, cantidad) => suma + cantidad, 0);

export const cambiar = (id, cantidad) => {
  const { [id]: _, ...resto } = cantidades();
  const limitada = Math.min(MAXIMO, Math.max(0, cantidad));
  actualizar(limitada === 0 ? resto : { ...resto, [id]: limitada });
};

export const agregar = (id) => cambiar(id, cantidadDe(id) + 1);
export const quitar = (id) => cambiar(id, 0);
export const vaciar = () => actualizar({});

/** Saca del carrito lo que ya no está en el catálogo. */
export const depurar = (productos) => {
  const vigentes = new Set(productos.map(({ id }) => String(id)));
  const entradas = Object.entries(cantidades());
  const quedan = entradas.filter(([id]) => vigentes.has(id));
  if (quedan.length < entradas.length) actualizar(Object.fromEntries(quedan));
};

export const renglones = (productos) => productos
  .filter((producto) => cantidadDe(producto.id) > 0)
  .map((producto) => ({ producto, cantidad: cantidadDe(producto.id) }));
