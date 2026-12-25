import { ErrorApi } from './error-api.js';

const MENSAJES = {
  401: 'Tu sesión terminó. Vuelve a ingresar.',
  403: 'Solo administración puede hacer esto.',
  404: 'No encontramos ese producto.',
  429: 'Demasiados intentos. Espera un minuto.',
};

const aFormulario = ({ imagen, ...datos }) => {
  const formulario = new FormData();
  Object.entries(datos).forEach(([campo, valor]) => formulario.append(campo, valor));
  if (imagen) formulario.append('image', imagen);
  return formulario;
};

/** Habla con la API de Laravel. Misma interfaz que `crearDemo`. */
export const crearRemoto = (url, leerToken) => {
  const pedir = async (ruta, { metodo = 'GET', cuerpo } = {}) => {
    const token = leerToken();
    const esFormulario = cuerpo instanceof FormData;
    let respuesta;

    try {
      respuesta = await fetch(`${url.replace(/\/$/, '')}/api/${ruta}`, {
        method: metodo,
        headers: {
          Accept: 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(cuerpo && !esFormulario && { 'Content-Type': 'application/json' }),
        },
        body: esFormulario ? cuerpo : cuerpo && JSON.stringify(cuerpo),
      });
    } catch {
      throw new ErrorApi('No pudimos conectar con la tienda. Revisa tu conexión.');
    }

    if (respuesta.status === 204) return null;
    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
      const { image, ...errores } = datos.errors ?? {};
      const campos = Object.fromEntries(
        Object.entries(image ? { ...errores, imagen: image } : errores).map(([campo, [mensaje]]) => [campo, mensaje]),
      );
      const mensaje = MENSAJES[respuesta.status] ?? Object.values(campos)[0] ?? 'Algo salió mal. Intenta de nuevo.';
      throw new ErrorApi(mensaje, { estado: respuesta.status, campos });
    }

    return datos;
  };

  return {
    productos: () => pedir('productos'),
    crearProducto: (datos) => pedir('productos', { metodo: 'POST', cuerpo: aFormulario(datos) }),
    // PHP solo lee archivos en POST; `_method` le indica a Laravel que es un PUT.
    editarProducto: (id, datos) => pedir(`productos/${id}`, { metodo: 'POST', cuerpo: aFormulario({ ...datos, _method: 'PUT' }) }),
    borrarProducto: (id) => pedir(`productos/${id}`, { metodo: 'DELETE' }),
    registrar: (datos) => pedir('registro', { metodo: 'POST', cuerpo: datos }),
    ingresar: (datos) => pedir('ingresar', { metodo: 'POST', cuerpo: datos }),
    salir: () => pedir('salir', { metodo: 'POST' }),
  };
};
