const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

class Seguro {
  constructor(texto) { this.texto = texto; }
  toString() { return this.texto; }
}

const escapar = (valor) => {
  if (valor instanceof Seguro) return valor.texto;
  if (Array.isArray(valor)) return valor.map(escapar).join('');
  if (valor === null || valor === undefined || valor === false) return '';
  return String(valor).replace(/[&<>"']/g, (caracter) => ENTIDADES[caracter]);
};

/** Plantilla que escapa todo lo que se interpola: los datos nunca se interpretan como HTML. */
export const html = (partes, ...valores) => new Seguro(
  partes.reduce((texto, parte, i) => texto + escapar(valores[i - 1]) + parte),
);

export const pintar = (elemento, contenido) => { elemento.innerHTML = escapar(contenido); };
