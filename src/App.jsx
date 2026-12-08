import GuiaRegistro from "./GuiaRegistro";
import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import { observe, refresh, request } from "./api";
import { Cover, Card, Receipt } from "./shop";
import { Field, Profile } from "./forms";
import Panel from "./admin";
import { noticias } from "./data/noticias";
import { formatearPrecio as money } from "./utils/formatearPrecio";
const empty = { books: [], cats: [], orders: [], users: [], messages: [] };
let sequence = 0;
export default function App() {
  const loc = useLocation(),
    go = useNavigate(),
    [, page, id] = loc.pathname.split("/");
  const [user, setUser] = useState(undefined),
    [data, setData] = useState(empty),
    [msg, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [shipping, setShipping] = useState(false);
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.siamesCart || "{}");
      return Object.fromEntries(
        Object.entries(saved).filter(
          ([id, n]) => /^\d+$/.test(id) && Number.isSafeInteger(n) && n > 0,
        ),
      );
    } catch {
      return {};
    }
  });
  const { books, cats, orders } = data,
    staff = user && user.role !== "CLIENTE",
    admin = user?.role === "ADMIN",
    panel = admin ? "/panel/inicio" : "/panel/products";
  const reload = useCallback(async () => {
    const ticket = ++sequence;
    const [books, cats, orders, users, messages] = await Promise.all([
      request("/products"),
      request("/categories"),
      user ? request("/orders") : [],
      admin ? request("/admin/users") : [],
      admin ? request("/admin/messages") : [],
    ]);
    if (ticket === sequence)
      setData({
        books,
        cats,
        orders: orders.sort((a, b) => b.id - a.id),
        users,
        messages,
      });
  }, [admin, user]);
  useEffect(() => {
    observe((u) => {
      sequence++;
      setData(empty);
      setUser(u);
    });
    refresh().catch(() => {});
  }, []);
  useEffect(() => {
    if (user !== undefined)
      Promise.resolve()
        .then(reload)
        .catch((e) =>
          setNotice(
            "No se pudo cargar la tienda. Comprueba que la API esté activa. " +
              e.message,
          ),
        );
  }, [user, reload]);
  useEffect(() => {
    localStorage.siamesCart = JSON.stringify(cart);
  }, [cart]);
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => setNotice(""), 0);
    return () => clearTimeout(timer);
  }, [loc.pathname]);
  async function run(fn) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  const submit = (fn) => (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    run(() => fn(Object.fromEntries(new FormData(form)), form));
  };
  const lines = books.filter((p) => cart[p.id] > 0),
    count = lines.reduce((n, p) => n + cart[p.id], 0),
    total = lines.reduce((n, p) => n + p.price * cart[p.id], 0);
  function add(p, n = 1) {
    const q = (cart[p.id] || 0) + n;
    if (n > 0 && q > p.stock)
      return setNotice("No hay más unidades disponibles.");
    setCart({ ...cart, [p.id]: Math.max(0, q) });
    setNotice(
      n > 0 ? p.title + " se agregó al carrito." : "Carrito actualizado.",
    );
  }
  const params = new URLSearchParams(loc.search),
    query = params.get("q") || "",
    cat = params.get("cat") || "";
  function filter(k, v) {
    params.set(k, v);
    go("/productos?" + params, { replace: true });
  }
  const norm = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const filtered = books.filter(
    (p) =>
      (!cat || String(p.category.id) === cat) &&
      norm(p.title + " " + p.author + " " + p.isbn).includes(norm(query)),
  );
  const grid = (list) => (
    <div className="shelves">
      {list.map((p) => (
        <Card
          key={p.id}
          book={p}
          add={user?.role === "VENDEDOR" ? null : add}
        />
      ))}
    </div>
  );
  function content() {
    if (user === undefined) return <p>Cargando la tienda…</p>;
    switch (page) {
      case "":
        return (
          <>
            <section className="hero">
              <small>LIBRERÍA INDEPENDIENTE · CHILE</small>
              <h1>
                Historias para
                <br />
                perderse un rato.
              </h1>
              <p>Libros, ilustración y juegos de mesa para compartir.</p>
              <Link className="cta" to="/productos">
                Explorar catálogo →
              </Link>
            </section>
            <section>
              <div className="line heading">
                <h2>Selección de la librería</h2>
                <Link to="/productos">Ver todo →</Link>
              </div>
              {grid(books.slice(0, 4))}
            </section>
            <section className="heading">
              <h2>Para jugar en compañía</h2>
              {grid(books.filter((p) => p.category.name.includes("Juegos")))}
            </section>
          </>
        );
      case "categorias":
        return (
          <>
            <h1>Categorías</h1>
            {cats.map((c) => (
              <Link
                className="box line"
                key={c.id}
                to={"/productos?cat=" + c.id}
              >
                {c.name}{" "}
                <span>
                  {books.filter((p) => p.category.id === c.id).length} títulos →
                </span>
              </Link>
            ))}
          </>
        );
      case "productos": {
        if (id) {
          const p = books.find((x) => String(x.id) === id);
          return p ? (
            <article className="detail">
              <div className="shelf">
                <Cover book={p} />
              </div>
              <div>
                <Link to="/productos">← Catálogo</Link>
                <h1>{p.title}</h1>
                <h3>{p.author}</h3>
                <p>
                  {p.category.name} · {p.isbn}
                </p>
                <p>{p.description}</p>
                <h2>{money(p.price)}</h2>
                <p>{p.stock} disponibles</p>
                {user?.role !== "VENDEDOR" && (
                  <>
                    <button disabled={!p.stock} onClick={() => add(p)}>
                      Agregar al carrito
                    </button>{" "}
                    <Link to="/carrito">Ver carrito</Link>
                  </>
                )}
              </div>
            </article>
          ) : (
            <p>
              Producto no disponible. <Link to="/productos">Volver</Link>
            </p>
          );
        }
        return (
          <>
            <h1>Catálogo</h1>
            <div className="filters">
              <label>
                Buscar por título, autor o código
                <input
                  type="search"
                  value={query}
                  onChange={(e) => filter("q", e.target.value)}
                />
              </label>
              <label>
                Categoría
                <select
                  value={cat}
                  onChange={(e) => filter("cat", e.target.value)}
                >
                  <option value="">Todas</option>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p>{filtered.length} resultados</p>
            {grid(filtered)}
          </>
        );
      }
      case "login":
        return user ? (
          <Navigate
            to={
              Object.values(cart).some(Boolean) && !staff
                ? "/carrito"
                : staff
                  ? panel
                  : "/mi-cuenta"
            }
            replace
          />
        ) : (
          <form
            className="box narrow"
            onSubmit={submit(async (d) => {
              await request("/auth/login", "POST", d);
            })}
          >
            <h1>Iniciar sesión</h1>
            <Field
              label="Correo electrónico"
              data-login="yes"
              type="email"
              name="email"
              autoComplete="email"
              maxLength={100}
            />
            <Field
              label="Contraseña"
              type="password"
              name="password"
              autoComplete="current-password"
            />
            <button>Entrar</button> <Link to="/registro">Crear cuenta</Link>
            {params.has("ok") && <p>Cuenta creada. Ingresa con tu correo.</p>}
          </form>
        );
      case "registro":
        return (
          <form
            className="box narrow"
            onSubmit={submit(async (d) => {
              if (d.repeat !== d.password)
                throw Error("Revisa ambas contraseñas.");
              delete d.repeat;
              await request("/auth/register", "POST", d);
              go("/login?ok=1");
            })}
          >
            <h1>Crear cuenta</h1>
            <GuiaRegistro />
            <p>Usa un correo Gmail, Duoc o Profesor Duoc.</p>
            <Profile />
            <button>Registrarme</button>
          </form>
        );
      case "carrito":
      case "pago":
        return (
          <>
            <h1>{page === "pago" ? "Confirmar compra" : "Tu carrito"}</h1>
            {!count ? (
              <p>
                Tu carrito está vacío.{" "}
                <Link to="/productos">Explorar catálogo</Link>
              </p>
            ) : (
              <>
                {lines.map((p) => (
                  <div className="line box" key={p.id}>
                    <strong>{p.title}</strong>
                    <div>
                      <button
                        className="light"
                        aria-label={"Restar " + p.title}
                        onClick={() => add(p, -1)}
                      >
                        −
                      </button>{" "}
                      {cart[p.id]}{" "}
                      <button
                        className="light"
                        aria-label={"Sumar " + p.title}
                        onClick={() => add(p)}
                      >
                        +
                      </button>{" "}
                      <button
                        className="light"
                        onClick={() => add(p, -cart[p.id])}
                      >
                        Quitar
                      </button>
                    </div>
                    {money(p.price * cart[p.id])}
                  </div>
                ))}
                <h2>Total {money(total)}</h2>
                {!user ? (
                  <Link className="cta" to="/login">
                    Ingresar para comprar
                  </Link>
                ) : user.role === "VENDEDOR" ? (
                  <p>El vendedor solo consulta pedidos.</p>
                ) : page === "carrito" ? (
                  <Link className="cta" to="/pago">
                    Continuar al pago
                  </Link>
                ) : (
                  <form
                    className="box"
                    onSubmit={submit(async (d) => {
                      if (d.payment === "Rechazar") return go("/rechazado");
                      const o = await request("/orders", "POST", {
                        delivery: shipping
                          ? "Despacho a " + d.address
                          : "Retiro en librería",
                        payment: d.payment,
                        items: lines.map((p) => ({
                          productId: p.id,
                          quantity: cart[p.id],
                        })),
                      });
                      setCart({});
                      setData((old) => ({
                        ...old,
                        orders: [o, ...old.orders],
                      }));
                      go("/exito/" + o.id);
                      await reload();
                    })}
                  >
                    <h3>Entrega y pago simulado</h3>
                    <p>
                      Sin cobro real. El despacho de demostración no tiene
                      costo.
                    </p>
                    <label>
                      Entrega
                      <select
                        value={shipping ? "envio" : "retiro"}
                        onChange={(e) =>
                          setShipping(e.target.value === "envio")
                        }
                      >
                        <option value="retiro">Retiro en librería</option>
                        <option value="envio">Despacho a domicilio</option>
                      </select>
                    </label>
                    {shipping && (
                      <Field
                        label="Dirección completa y comuna"
                        name="address"
                        maxLength={390}
                        defaultValue={[user.address, user.commune, user.region]
                          .filter(Boolean)
                          .join(", ")}
                      />
                    )}
                    <Field
                      key={String(shipping)}
                      label="Método de pago"
                      name="payment"
                      choices={
                        shipping
                          ? ["Tarjeta simulada", "Rechazar"]
                          : ["Tarjeta simulada", "Pago al retirar", "Rechazar"]
                      }
                    />
                    <p>Elige «Rechazar» para ensayar un pago fallido.</p>
                    <button disabled={busy}>Confirmar pedido</button>
                  </form>
                )}
              </>
            )}
          </>
        );
      case "rechazado":
        return (
          <>
            <h1>Pago rechazado</h1>
            <p>
              Conservamos tu carrito. No se creó un pedido ni se descontó stock.
            </p>
            <Link to="/pago">Volver a intentar</Link>
          </>
        );
      case "exito":
      case "mi-cuenta":
        if (!user) return <Navigate to="/login" />;
        return (
          <>
            <h1>
              {page === "exito" && orders.some((o) => String(o.id) === id)
                ? "Pedido confirmado"
                : user.displayName}
            </h1>
            <p>
              {user.email} · {user.role}
            </p>
            {staff && <Link to={panel}>Abrir panel</Link>}
            <h2>{page === "exito" ? "Resumen" : "Pedidos"}</h2>
            {!orders.length && <p>Sin pedidos registrados.</p>}
            {orders
              .filter((o) => page !== "exito" || String(o.id) === id)
              .map((o) => (
                <Receipt key={o.id} order={o} />
              ))}
          </>
        );
      case "panel":
        return staff ? (
          <Panel
            key={id}
            section={id}
            user={user}
            {...data}
            run={run}
            submit={submit}
            reload={reload}
            notice={setNotice}
          />
        ) : (
          <Navigate to={user ? "/mi-cuenta" : "/login"} replace />
        );
      case "contacto":
        return (
          <form
            className="box narrow"
            onSubmit={submit(async (d, f) => {
              const r = await request("/contact", "POST", d);
              f.reset();
              setNotice("Consulta #" + r.id + " guardada para la librería.");
            })}
          >
            <h1>Contacto</h1>
            <Field label="Nombre" name="name" maxLength={100} />
            <Field
              label="Correo (opcional)"
              name="email"
              type="email"
              optional
              maxLength={100}
            />
            <Field
              label="Comentario"
              name="commentText"
              multi
              maxLength={500}
            />
            <button>Enviar consulta</button>
          </form>
        );
      case "blog":
        return (
          <>
            <h1>Diario Siamés</h1>
            {noticias
              .filter((n) => !id || n.id === id)
              .map((n) => (
                <article className="box narrow" key={n.id}>
                  <img className="news" src={n.imagen} alt={n.titulo} />
                  <h2>{n.titulo}</h2>
                  {id ? n.contenido : n.resumen}
                  <p>
                    <Link to={id ? "/blog" : "/blog/" + n.id}>
                      {id ? "Volver al diario" : "Leer artículo →"}
                    </Link>
                  </p>
                </article>
              ))}
          </>
        );
      case "nosotros":
        return (
          <article className="narrow">
            <h1>Sobre Siamés</h1>
            <p>
              Reunimos literatura chilena, mundos ilustrados y juegos de mesa
              para quienes disfrutan una buena historia. Nuestro gato lector te
              acompaña desde la primera página.
            </p>
            <GuiaRegistro />
            <h2>Cómo comprar</h2>
            <video
              controls
              playsInline
              preload="metadata"
              aria-label="Cómo comprar en Siamés"
            >
              <source src="/guia.webm" type="video/webm" />
              <source src="/guia.mp4" type="video/mp4" />
            </video>
            <p>
              Explora el catálogo, agrega un título, inicia sesión y confirma la
              entrega. Encontrarás el resumen en tu cuenta.
            </p>
          </article>
        );
      case "terminos":
        return (
          <article className="narrow">
            <h1>Condiciones de la tienda</h1>
            <p>
              Proyecto académico de Vicente Pino. Los precios están en pesos
              chilenos. Los pagos y despachos son simulados. Usa datos
              ficticios. El navegador guarda el carrito y el servidor conserva
              cuentas, pedidos y consultas. Cierra sesión si compartes el
              equipo.
            </p>
          </article>
        );
      default:
        return <Link to="/">Página no encontrada. Volver al inicio</Link>;
    }
  }
  return (
    <>
      <header>
        <div className="container line">
          <Link className="brand" to="/">
            <img src="/gato.webp" alt="" />
            Librería Siamés
          </Link>
          <nav>
            <Link to="/productos">Catálogo</Link>
            {user?.role !== "VENDEDOR" && (
              <>
                <Link to="/categorias">Categorías</Link>
                <Link to="/blog">Diario</Link>
                <Link to="/nosotros">Nosotros</Link>
                <Link to="/contacto">Contacto</Link>
              </>
            )}
          </nav>
          <div className="actions">
            {staff && <Link to={panel}>Panel</Link>}
            {user?.role === "VENDEDOR" ? (
              <Link to="/panel/orders">Pedidos del local</Link>
            ) : (
              <Link to={user ? "/mi-cuenta" : "/login"}>
                {user ? "Mi cuenta" : "Ingresar"}
              </Link>
            )}
            {user && (
              <button
                className="light"
                onClick={() =>
                  run(async () => {
                    await request("/auth/logout", "POST");
                    setCart({});
                    go("/");
                  })
                }
              >
                Salir
              </button>
            )}
            {user?.role !== "VENDEDOR" && (
              <Link className="cta" to="/carrito">
                Carrito · {count}
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="container">
        {msg && (
          <div className="notice line" role="status">
            <span>{msg}</span>
            <button aria-label="Cerrar aviso" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}
        <div key={loc.pathname}>{content()}</div>
      </main>
      <footer>
        <div className="container line">
          <strong>Librería Siamés · Chile</strong>
          <Link to="/nosotros">Cómo comprar</Link>
          <Link to="/terminos">Condiciones</Link>
          <Link to="/contacto">Escríbenos</Link>
        </div>
      </footer>
    </>
  );
}
