import { api } from '../api.js';
import { enviando, mostrarErrores } from '../interfaz.js';
import { abrirSesion, destino } from '../sesion.js';

const formulario = document.querySelector('#registro');

const validar = ({ nombre, correo, password, repetir, acepto }) => ({
  ...(!nombre && { nombre: 'Escribe tu nombre.' }),
  ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) && { correo: 'Escribe un correo válido, como nombre@correo.com.' }),
  ...(!/^(?=.*\p{L})(?=.*\d).{8,72}$/u.test(password) && { password: 'Usa al menos 8 caracteres, con letras y números.' }),
  ...(repetir !== password && { repetir: 'Las contraseñas no coinciden.' }),
  ...(!acepto && { acepto: 'Debes aceptar el aviso de privacidad.' }),
});

document.querySelector('#a-ingresar').search = location.search;
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const { nombre, correo, password, repetir, acepto } = formulario.elements;
  const datos = {
    nombre: nombre.value.trim(),
    correo: correo.value.trim().toLowerCase(),
    password: password.value,
    repetir: repetir.value,
    acepto: acepto.checked,
  };
  if (mostrarErrores(formulario, validar(datos))) return;

  enviando(formulario, async () => {
    abrirSesion(await api.registrar({ nombre: datos.nombre, correo: datos.correo, password: datos.password }));
    location.href = destino();
  });
});
