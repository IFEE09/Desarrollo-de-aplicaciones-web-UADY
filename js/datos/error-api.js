/** Error con mensaje para la persona y, si aplica, un mensaje por campo del formulario. */
export class ErrorApi extends Error {
  constructor(mensaje, { estado = 0, campos = {} } = {}) {
    super(mensaje);
    this.estado = estado;
    this.campos = campos;
  }
}
