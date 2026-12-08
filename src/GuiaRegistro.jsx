export default function GuiaRegistro() {
  return (
    <details className="guia-registro">
      <summary>Cómo crear tu cuenta · Video de 1 min 16 s</summary>
      <video controls playsInline preload="none" aria-label="Registro paso a paso">
        <source src="/registro.mp4" type="video/mp4" />
      </video>
      <ol>
        <li>En Ingresar, elige Crear cuenta.</li>
        <li>Escribe tu RUN sin puntos ni guion, nombre, apellido y correo. La fecha de nacimiento es opcional.</li>
        <li>Selecciona región y comuna, y completa la dirección.</li>
        <li>Escribe dos veces la misma contraseña de 8 a 10 caracteres.</li>
        <li>Pulsa Registrarme. Cuando aparezca la confirmación, inicia sesión y revisa Mi cuenta.</li>
      </ol>
      <a href="/registro.mp4" download="Registro_Siames.mp4">Descargar el tutorial en MP4</a>
    </details>
  );
}
