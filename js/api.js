import { API_URL } from './config.js';
import { crearDemo } from './datos/demo.js';
import { crearRemoto } from './datos/remoto.js';
import { tokenActual, usuarioActual } from './sesion.js';

export const esDemo = !API_URL;
export const api = esDemo ? crearDemo(usuarioActual) : crearRemoto(API_URL, tokenActual);
