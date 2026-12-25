# Mercados México

Tienda en línea para productores y artesanos de Yucatán. Proyecto final de la materia **Desarrollo de Aplicaciones Web** de la Universidad Autónoma de Yucatán (UADY).

El sitio está hecho con **HTML, CSS y JavaScript sin dependencias**, y la API con **Laravel 13**.

**Demo:** https://ifee09.github.io/Desarrollo-de-aplicaciones-web-UADY/

![Portada de la tienda](docs/captura-tienda.png)

## Qué hace

- **Catálogo** con búsqueda (sin importar acentos), filtro por categoría y orden por precio. El filtro queda en la URL, así que se puede compartir.
- **Carrito** que se conserva al cerrar el navegador, con cantidades, descuentos y total.
- **Cuentas:** registro, ingreso y salida, con errores junto a cada campo.
- **Administración** de productos: agregar, editar y eliminar, con foto. Solo para la cuenta de administración.
- **Modo oscuro** automático, diseño para celular y uso completo con teclado.

El pedido es simulado: no hay cobros ni envíos.

| Carrito | Administración | Celular |
|---|---|---|
| ![Carrito](docs/captura-carrito.png) | ![Administración](docs/captura-admin.png) | ![Celular](docs/captura-celular.png) |

## Dos formas de usarla

| | Demostración | Con la API |
|---|---|---|
| Datos | `data/productos.json` y el navegador (`localStorage`) | Base de datos de Laravel |
| Requiere | Un navegador | PHP 8.3 o mayor y Composer |
| Se activa con | `API_URL = ''` | `API_URL = 'http://localhost:8000'` |

Las páginas no saben cuál de las dos usan: [`js/datos/demo.js`](js/datos/demo.js) y [`js/datos/remoto.js`](js/datos/remoto.js) ofrecen las mismas funciones, y [`js/config.js`](js/config.js) decide.

## Correrla en local

```bash
git clone https://github.com/IFEE09/Desarrollo-de-aplicaciones-web-UADY.git
cd Desarrollo-de-aplicaciones-web-UADY
python3 -m http.server 8080
# http://localhost:8080
```

Para conectarla a la API, en otra terminal:

```bash
cd api
composer setup      # instala, crea la base SQLite y carga el catálogo
php artisan serve   # http://localhost:8000
```

y pon `http://localhost:8000` en `js/config.js`.

Cuentas de prueba, en los dos modos (contraseña `mercado2026`):

- `cliente@mercadosmexico.test`
- `admin@mercadosmexico.test`

## API

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/productos?categoria=ropa` | Público |
| `GET` | `/api/productos/{id}` | Público |
| `POST` | `/api/productos` | Administración |
| `PUT` | `/api/productos/{id}` | Administración |
| `DELETE` | `/api/productos/{id}` | Administración |
| `POST` | `/api/registro`, `/api/ingresar` | Público, 10 intentos por minuto |
| `GET` | `/api/yo` | Con sesión |
| `POST` | `/api/salir` | Con sesión |

La sesión es un token de Laravel Sanctum en el encabezado `Authorization: Bearer …`.

## Estructura

```
*.html            Páginas del sitio
css/estilos.css   Estilos, con variables para modo claro y oscuro
js/
  config.js       Dirección de la API (vacía = demostración)
  datos/          Las dos fuentes de datos: demo.js y remoto.js
  paginas/        Un módulo por página
  html.js         Plantillas que escapan todo dato antes de mostrarlo
data/             Catálogo inicial, compartido por el sitio y la API
api/              API de Laravel, con sus pruebas
pruebas/          Pruebas de punta a punta (Playwright)
```

## Pruebas

```bash
npm install && npx playwright install chromium
npm test               # sitio en modo demostración, escritorio y celular
npm run test:api       # sitio conectado a Laravel (requiere `composer setup`)
cd api && composer test
```

## Equipo

- [Ivan Farid Espadas Escalante](https://github.com/IFEE09)
- [Manuel Jasaelle Peraza Soberanis](https://github.com/jasperaza)

También colaboraron [Fernanda Jacqueline López Madera](https://github.com/motionlessinpink), [Fabrizio Luna Castillo](https://github.com/fabriziomoon) y Maynor. La versión original que entregamos en 2021 está en el [historial](https://github.com/IFEE09/Desarrollo-de-aplicaciones-web-UADY/tree/c4d31ee).
