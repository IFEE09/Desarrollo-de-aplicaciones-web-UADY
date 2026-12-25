import { api } from '../api.js';
import { html, pintar } from '../html.js';
import { aviso, CATEGORIAS, enviando, foto, mostrarErrores } from '../interfaz.js';
import { dinero, precioFinal } from '../precios.js';
import { usuarioActual } from '../sesion.js';

const PESO_MAXIMO = 2 * 1024 * 1024;
const formulario = document.querySelector('#producto');
const lista = document.querySelector('#lista');
const dialogo = document.querySelector('#confirmar');
let productos = [];
let editando = null;

const renglon = (producto) => html`
  <li class="renglon">
    <div class="renglon__foto">${foto(producto)}</div>
    <div class="renglon__datos">
      <h3>${producto.nombre}</h3>
      <p>${CATEGORIAS[producto.categoria]} · ${dinero(precioFinal(producto))}${producto.descuento > 0 && ` (−${producto.descuento} %)`}</p>
    </div>
    <div class="renglon__acciones">
      <button class="boton boton--suave" type="button" data-editar="${producto.id}">Editar<span class="oculto"> ${producto.nombre}</span></button>
      <button class="boton boton--suave boton--peligro" type="button" data-borrar="${producto.id}">Eliminar<span class="oculto"> ${producto.nombre}</span></button>
    </div>
  </li>`;

const cargar = async () => {
  productos = await api.productos();
  pintar(lista, productos.map(renglon));
  document.querySelector('#cuenta').textContent = `${productos.length} en el catálogo`;
};

const editar = (producto) => {
  editando = producto?.id ?? null;
  formulario.reset();
  mostrarErrores(formulario, {});
  if (producto) {
    ['nombre', 'descripcion', 'precio', 'descuento', 'categoria'].forEach((campo) => { formulario.elements[campo].value = producto[campo]; });
  }
  document.querySelector('#titulo-formulario').textContent = producto ? `Editar: ${producto.nombre}` : 'Agregar producto';
  formulario.querySelector('[type=submit]').textContent = producto ? 'Guardar cambios' : 'Agregar producto';
  document.querySelector('#cancelar').hidden = !producto;
};

const validar = ({ nombre, descripcion, precio, descuento, imagen }) => ({
  ...(!nombre && { nombre: 'Escribe el nombre.' }),
  ...(!descripcion && { descripcion: 'Escribe una descripción.' }),
  ...(!(precio >= 1 && precio <= 999999) && { precio: 'Escribe un precio entre 1 y 999,999.' }),
  ...(!(Number.isInteger(descuento) && descuento >= 0 && descuento <= 90) && { descuento: 'Usa un número entero de 0 a 90.' }),
  ...(imagen && !/^image\/(jpeg|png|webp)$/.test(imagen.type) && { imagen: 'Usa una imagen JPG, PNG o WebP.' }),
  ...(imagen?.size > PESO_MAXIMO && { imagen: 'La imagen no puede pesar más de 2 MB.' }),
});

const iniciar = () => {
  document.querySelector('#panel').hidden = false;
  pintar(formulario.elements.categoria, Object.entries(CATEGORIAS).map(([valor, nombre]) => html`<option value="${valor}">${nombre}</option>`));

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const { nombre, descripcion, precio, descuento, categoria, imagen } = formulario.elements;
    const datos = {
      nombre: nombre.value.trim(),
      descripcion: descripcion.value.trim(),
      precio: Number(precio.value),
      descuento: Number(descuento.value || 0),
      categoria: categoria.value,
      imagen: imagen.files[0],
    };
    if (mostrarErrores(formulario, validar(datos))) return;

    enviando(formulario, async () => {
      await (editando ? api.editarProducto(editando, datos) : api.crearProducto(datos));
      aviso(editando ? 'Cambios guardados.' : `${datos.nombre} ya está en la tienda.`);
      editar(null);
      await cargar();
    });
  });

  document.querySelector('#cancelar').addEventListener('click', () => editar(null));
  lista.addEventListener('click', ({ target }) => {
    const boton = target.closest('button');
    if (!boton) return;
    const producto = productos.find(({ id }) => id === Number(boton.dataset.editar ?? boton.dataset.borrar));
    if (boton.dataset.editar) {
      editar(producto);
      formulario.scrollIntoView();
      formulario.elements.nombre.focus({ preventScroll: true });
      return;
    }
    dialogo.querySelector('strong').textContent = producto.nombre;
    dialogo.returnValue = '';
    dialogo.dataset.id = producto.id;
    dialogo.showModal();
  });
  dialogo.addEventListener('close', async () => {
    if (dialogo.returnValue !== 'eliminar') return;
    const id = Number(dialogo.dataset.id);
    try {
      await api.borrarProducto(id);
      if (editando === id) editar(null);
      aviso('Producto eliminado.');
      await cargar();
    } catch (error) {
      aviso(error.message, 'mal');
    }
  });

  cargar().catch((error) => aviso(error.message, 'mal'));
};

if (usuarioActual()?.admin) iniciar();
else location.replace('ingresar.html?volver=admin.html');
