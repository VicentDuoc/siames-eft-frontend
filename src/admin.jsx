import Servicios from "./Servicios";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Field, Profile, ProductForm } from "./forms";
import { request } from "./api";
import { Receipt } from "./shop";
import { formatearPrecio as money } from "./utils/formatearPrecio";
export default function Panel({
  section,
  user,
  books,
  cats,
  orders,
  users,
  messages,
  run,
  submit,
  reload,
  notice,
}) {
  const admin = user.role === "ADMIN",
    [edit, set] = useState(null);
  const tabs = admin
    ? {
        inicio: "Resumen",
        products: "Productos",
        categories: "Categorías",
        users: "Usuarios",
        orders: "Pedidos",
        messages: "Consultas",
      }
    : { products: "Productos", orders: "Pedidos" };
  const rows = { products: books, categories: cats, users }[section];
  async function save(data, remove = false) {
    if (data.repeat !== data.password)
      throw Error("Las contraseñas deben coincidir.");
    delete data.repeat;
    const id = remove ? data.id : edit.id;
    await request(
      "/admin/" + section + (id ? "/" + id : ""),
      remove ? "DELETE" : id ? "PUT" : "POST",
      remove ? undefined : data,
    );
    set(null);
    await reload();
    notice(remove ? "Registro eliminado." : "Cambios guardados.");
  }
  return (
    <div className="panel">
      <aside>
        <small>{user.role}</small>
        {Object.entries(tabs).map(([k, v]) => (
          <Link
            className={section === k ? "selected" : ""}
            key={k}
            to={"/panel/" + k}
          >
            {v}
          </Link>
        ))}
      </aside>
      <section>
        <h1>{tabs[section] || "Acceso restringido"}</h1>
        {section === "inicio" && admin && <Servicios />}
        {section === "inicio" && admin && (
          <div className="box">
            <h3>
              {books.length} productos · {users.length} usuarios ·{" "}
              {orders.length} pedidos
            </h3>
            <p>
              Total registrado (simulación){" "}
              {money(orders.reduce((a, o) => a + o.total, 0))}
            </p>
            <h3>Reposición</h3>
            {books
              .filter((p) => p.stock <= (p.critical ?? 5))
              .map((p) => (
                <p key={p.id}>
                  {p.title} · {p.stock} disponibles
                </p>
              ))}
          </div>
        )}
        {section === "orders" &&
          (!orders.length
            ? "Sin pedidos."
            : orders.map((o) => (
                <details className="box" key={o.id}>
                  <summary>
                    #{o.id} · {o.customerEmail} · {money(o.total)}
                  </summary>
                  <Receipt order={o} />
                </details>
              )))}
        {admin &&
          section === "messages" &&
          (!messages.length
            ? "Sin consultas."
            : messages.map((m) => (
                <article className="box" key={m.id}>
                  #{m.id} · {m.name} · {m.email}
                  <p>{m.commentText}</p>
                </article>
              )))}
        {rows && tabs[section] && (
          <>
            {admin &&
              (edit ? (
                <form
                  className="box"
                  key={edit.id || 0}
                  onSubmit={submit((d) => save(d))}
                >
                  <h3>{edit.id ? "Editar" : "Nuevo registro"}</h3>
                  {section === "products" ? (
                    <ProductForm item={edit} cats={cats} />
                  ) : section === "users" ? (
                    <Profile item={edit} admin />
                  ) : (
                    <Field
                      label="Nombre"
                      name="name"
                      defaultValue={edit.name}
                      maxLength={100}
                    />
                  )}
                  <button>Guardar</button>{" "}
                  <button
                    type="button"
                    className="light"
                    onClick={() => set(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <button onClick={() => set({})}>Nuevo registro</button>
              ))}
            {rows.map((r) => (
              <article className="line box" key={r.id}>
                <div>
                  {r.title ? (
                    <Link to={"/productos/" + r.id}>
                      {r.title} · {money(r.price)} · Stock {r.stock}{" "}
                      {r.stock <= (r.critical ?? 5) && "⚠ Crítico"}
                    </Link>
                  ) : (
                    r.name ||
                    r.displayName +
                      " " +
                      (r.surname || "") +
                      " · " +
                      r.email +
                      " · " +
                      r.role
                  )}
                </div>
                {admin && !(section === "users" && user.id === r.id) && (
                  <div>
                    <button
                      className="light"
                      onClick={() => {
                        set(r);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Editar
                    </button>{" "}
                    <button
                      className="light"
                      onClick={() =>
                        confirm("¿Eliminar este registro?") &&
                        run(() => save(r, true))
                      }
                    >
                      Eliminar
                    </button>
                  </div>
                )}
              </article>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
