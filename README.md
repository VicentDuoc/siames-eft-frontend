# Librería Siamés · Frontend de la EFT
Vicente Pino · DSY1104 · Duoc UC

React, React Router, Vite, Bootstrap y CSS. Ejecuta ambos microservicios del repositorio backend, Identidad en 8081 y Tienda en 8080. En esta carpeta usa Node 24, npm y Chrome.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Abre http://127.0.0.1:5173/. Vite reenvía /api a Tienda y esta deriva las rutas de cuentas a Identidad. Mantén el mismo host para la cookie. En Panel → Resumen, un administrador puede consultar ambos estados y abrir cada Swagger. Los enlaces apuntan al equipo local.

## Verificación
- npm run lint revisa el código.
- npm run test:coverage genera coverage/index.html con Vitest y V8.
- npm run test:jasmine ejecuta Jasmine y Karma en ChromeHeadless. Define CHROME_BIN si Chrome está en una ruta especial.
- npm run build genera dist. Para la versión local integrada copia su contenido a Inicio/web.

## Guía de código
App.jsx coordina rutas, carrito y compra. shop.jsx recibe productos por props. forms.jsx valida entradas y filtra comunas. admin.jsx muestra las funciones del perfil. Servicios.jsx consulta la disponibilidad de cada API. api.js envía JSON y renueva el JWT. Solo las cantidades del carrito se guardan en localStorage. El servidor comprueba precios y permisos.

Las portadas y noticias provienen del caso académico anterior. Las comunas proceden del Anexo 2. El pago es simulado. Usa datos ficticios.

## Registro de cliente
En Crear cuenta y Nosotros se puede desplegar el tutorial, seguir los pasos escritos o descargar el [video de registro](public/registro.mp4). Se grabó en una copia de demostración con datos de prueba. El tutorial de compra sigue en Nosotros.

El catálogo se consulta en la API. Para añadir Given en MySQL, sigue las instrucciones del [backend](https://github.com/VicentDuoc/siames-eft-backend). Los registros de cada instalación permanecen en su base local.

El tutorial de 1 min 23 s presenta una sesión real de prueba dentro de un navegador simulado. Incluye instrucciones en pantalla y sonidos de interacción. [Subtítulos en español](public/registro.srt).
