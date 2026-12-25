import { api, esDemo } from '../api.js';
import { enviando, mostrarErrores } from '../interfaz.js';
import { abrirSesion, destino } from '../sesion.js';

const formulario = document.querySelector('#ingresar');

document.querySelector('#cuentas').hidden = !esDemo;
document.querySelector('#a-registro').search = location.search;
document.querySelectorAll('[data-cuenta]').forEach((boton) => boton.addEventListener('click', () => {
  formulario.elements.correo.value = boton.dataset.cuenta;
  formulario.elements.password.value = 'mercado2026';
  formulario.requestSubmit();
}));

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const correo = formulario.elements.correo.value.trim().toLowerCase();
  const password = formulario.elements.password.value;
  const errores = {
    ...(!correo && { correo: 'Escribe tu correo.' }),
    ...(!password && { password: 'Escribe tu contraseña.' }),
  };
  if (mostrarErrores(formulario, errores)) return;

  enviando(formulario, async () => {
    abrirSesion(await api.ingresar({ correo, password }));
    location.href = destino();
  });
});
