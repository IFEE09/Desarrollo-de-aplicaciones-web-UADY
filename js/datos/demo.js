import { guardar, leer } from '../almacen.js';
import { ErrorApi } from './error-api.js';

const LADO_MAXIMO = 480;
const CUENTAS = [
  { nombre: 'Cliente de prueba', correo: 'cliente@mercadosmexico.test', password: 'mercado2026', admin: false },
  { nombre: 'Administración', correo: 'admin@mercadosmexico.test', password: 'mercado2026', admin: true },
];

const aHex = (bytes) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');

const cifrar = async (password, sal) => {
  const codificar = (texto) => new TextEncoder().encode(texto);
  const clave = await crypto.subtle.importKey('raw', codificar(password), 'PBKDF2', false, ['deriveBits']);
  return aHex(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: codificar(sal), iterations: 100_000 }, clave, 256,
  ));
};

/** Reduce la foto antes de guardarla: el almacenamiento del navegador es de unos 5 MB. */
const reducirImagen = async (archivo) => {
  let mapa;
  try {
    mapa = await createImageBitmap(archivo);
  } catch {
    throw new ErrorApi('El archivo debe ser una imagen.', { campos: { imagen: 'El archivo debe ser una imagen.' } });
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(mapa.width * escala);
  lienzo.height = Math.round(mapa.height * escala);
  lienzo.getContext('2d').drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL('image/webp', 0.85);
};

/** Tienda sin servidor: el catálogo sale de un JSON y los cambios se guardan en este navegador. */
export const crearDemo = (leerUsuario) => {
  const productos = async () => {
    const guardado = leer('catalogo', null);
    if (guardado) return guardado;
    const respuesta = await fetch('data/productos.json');
    if (!respuesta.ok) throw new ErrorApi('No pudimos cargar los productos.', { estado: respuesta.status });
    return respuesta.json();
  };

  const guardarCatalogo = (lista) => {
    try {
      guardar('catalogo', lista);
    } catch {
      throw new ErrorApi('Este navegador ya no tiene espacio. Usa una foto más ligera.');
    }
  };

  const exigirAdmin = () => {
    if (!leerUsuario()?.admin) throw new ErrorApi('Solo administración puede hacer esto.', { estado: 403 });
  };

  const abrir = ({ nombre, correo, admin }) => ({ token: 'demo', usuario: { nombre, correo, admin } });

  return {
    productos,

    async crearProducto({ imagen, ...datos }) {
      exigirAdmin();
      const lista = await productos();
      const id = Math.max(0, ...lista.map((producto) => producto.id)) + 1;
      const nuevo = { id, ...datos, imagen: imagen ? await reducirImagen(imagen) : null };
      guardarCatalogo([...lista, nuevo]);
      return nuevo;
    },

    async editarProducto(id, { imagen, ...datos }) {
      exigirAdmin();
      const lista = await productos();
      const actual = lista.find((producto) => producto.id === id);
      if (!actual) throw new ErrorApi('No encontramos ese producto.', { estado: 404 });
      const editado = { ...actual, ...datos, ...(imagen && { imagen: await reducirImagen(imagen) }) };
      guardarCatalogo(lista.map((producto) => (producto.id === id ? editado : producto)));
      return editado;
    },

    async borrarProducto(id) {
      exigirAdmin();
      guardarCatalogo((await productos()).filter((producto) => producto.id !== id));
    },

    async registrar({ nombre, correo, password }) {
      const usuarios = leer('usuarios', []);
      if ([...CUENTAS, ...usuarios].some((usuario) => usuario.correo === correo)) {
        const mensaje = 'Ya hay una cuenta con ese correo.';
        throw new ErrorApi(mensaje, { estado: 422, campos: { correo: mensaje } });
      }
      const sal = crypto.randomUUID();
      guardar('usuarios', [...usuarios, { nombre, correo, sal, clave: await cifrar(password, sal) }]);
      return abrir({ nombre, correo, admin: false });
    },

    async ingresar({ correo, password }) {
      const cuenta = CUENTAS.find((usuario) => usuario.correo === correo && usuario.password === password);
      if (cuenta) return abrir(cuenta);
      const usuario = leer('usuarios', []).find((otro) => otro.correo === correo);
      if (usuario && usuario.clave === await cifrar(password, usuario.sal)) return abrir({ ...usuario, admin: false });
      const mensaje = 'Correo o contraseña incorrectos.';
      throw new ErrorApi(mensaje, { estado: 422, campos: { correo: mensaje } });
    },

    async salir() {},
  };
};
