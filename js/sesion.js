import { borrar, guardar, leer } from './almacen.js';

const DESTINOS = ['index.html', 'carrito.html', 'admin.html'];

export const usuarioActual = () => leer('sesion', null)?.usuario ?? null;
export const tokenActual = () => leer('sesion', null)?.token ?? null;
export const abrirSesion = (sesion) => guardar('sesion', sesion);
export const cerrarSesion = () => borrar('sesion');

/** A dónde ir después de ingresar. Solo páginas propias, para que un enlace no mande a otro sitio. */
export const destino = () => {
  const volver = new URLSearchParams(location.search).get('volver');
  if (DESTINOS.includes(volver)) return volver;
  return usuarioActual()?.admin ? 'admin.html' : 'index.html';
};
