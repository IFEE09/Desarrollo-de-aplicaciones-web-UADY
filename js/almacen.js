const PREFIJO = 'mercados.';

/** localStorage con JSON; si el dato falta o está dañado, devuelve el valor de respaldo. */
export const leer = (clave, respaldo) => {
  try {
    return JSON.parse(localStorage.getItem(PREFIJO + clave)) ?? respaldo;
  } catch {
    return respaldo;
  }
};

export const guardar = (clave, valor) => localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));

export const borrar = (clave) => localStorage.removeItem(PREFIJO + clave);
