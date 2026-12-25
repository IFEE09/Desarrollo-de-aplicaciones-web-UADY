const formato = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export const dinero = (cantidad) => formato.format(cantidad);

const redondear = (cantidad) => Math.round(cantidad * 100) / 100;

export const precioFinal = ({ precio, descuento }) => redondear(precio * (1 - (descuento ?? 0) / 100));

export const totales = (renglones) => {
  const sumar = (precioDe) => redondear(renglones.reduce((suma, { producto, cantidad }) => suma + precioDe(producto) * cantidad, 0));
  const subtotal = sumar((producto) => producto.precio);
  const total = sumar(precioFinal);
  return { subtotal, ahorro: redondear(subtotal - total), total };
};
