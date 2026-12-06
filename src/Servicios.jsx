import { useEffect, useState } from "react";
const servicios = [
  ["Identidad", "/identity-health", 8081, "Cuentas, roles y sesión"],
  ["Tienda", "/health", 8080, "Catálogo, pedidos y consultas"],
];
export default function Servicios() {
  const [estados, set] = useState([]),
    [revision, actualizar] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    servicios.forEach(async ([, path], i) => {
      let ok = false;
      try {
        const r = await fetch("/api/v1" + path, { signal: controller.signal });
        ok = r.ok && (await r.json()).status === "UP";
      } catch {
        ok = false;
      }
      if (!controller.signal.aborted) set((prev) => ({ ...prev, [i]: ok }));
    });
    return () => controller.abort();
  }, [revision]);
  return (
    <section className="box">
      <div className="line">
        <h3>Servicios de la librería</h3>
        <button
          className="light"
          onClick={() => {
            set([]);
            actualizar((n) => n + 1);
          }}
        >
          Comprobar conexión
        </button>
      </div>
      {servicios.map(([nombre, , port, detalle], i) => (
        <article className="line py-3 border-bottom" key={port}>
          <div>
            <strong>
              {nombre} · {port}
            </strong>
            <div>{detalle}</div>
          </div>
          <span
            role="status"
            className={estados[i] ? "text-success" : "text-secondary"}
          >
            {estados[i] === undefined
              ? "Consultando…"
              : estados[i]
                ? "En línea"
                : "Sin conexión"}
          </span>
          <a
            href={"http://127.0.0.1:" + port + "/swagger-ui/index.html"}
            target="_blank"
            rel="noreferrer"
          >
            Swagger de {nombre} ↗
          </a>
        </article>
      ))}
    </section>
  );
}
