# Librería Siamés · Frontend EFT
Vicente Pino · Duoc UC · DSY1104

React, Vite, React Router, Bootstrap y CSS propio. Usa Node 24, npm y Chrome. Primero levanta la API en 127.0.0.1:8080. Ejecuta en esta carpeta

```sh
npm ci
npm run dev
```

Abre http://127.0.0.1:5173/ y usa siempre el mismo host para mantener la cookie. Vite reenvía /api al backend. En producción sirve dist con la API bajo el mismo origen y devuelve index.html al recargar rutas React.

## Comprobaciones
- npm run lint
- npm run test:coverage genera coverage/index.html con Vitest y V8.
- npm run test:jasmine empaqueta las pruebas con esbuild y ejecuta Jasmine en ChromeHeadless mediante Karma. Si Chrome está en otra carpeta define CHROME_BIN.
- npm run build genera dist.

## Dónde explicar el código
App.jsx coordina rutas, carrito, compra y sesión. shop.jsx recibe productos por props. forms.jsx reutiliza validaciones y filtra comunas. admin.jsx presenta los mantenedores según el perfil. api.js centraliza JSON, Bearer y renovación. El servidor vuelve a verificar permisos y precios. Solo las cantidades del carrito permanecen en localStorage.

Las portadas y noticias provienen de la entrega anterior. Las regiones y comunas provienen del Anexo 2 de la asignatura. Los pagos y noticias son parte del caso académico. Usa datos ficticios.
