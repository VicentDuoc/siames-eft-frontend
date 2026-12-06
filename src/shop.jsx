import { Link } from "react-router-dom";
import { formatearPrecio as money } from "./utils/formatearPrecio";
export function Cover({ book }) {
  return (
    <img
      className="cover"
      src={book.image || "/gato.webp"}
      alt={"Portada de " + book.title}
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("/gato.webp"))
          e.currentTarget.src = "/gato.webp";
      }}
    />
  );
}
export function Card({ book, add }) {
  return (
    <article className="book">
      <Link to={"/productos/" + book.id}>
        <div className="shelf">
          <Cover book={book} />
        </div>
        <small>{book.category.name}</small>
        <h3>{book.title}</h3>
      </Link>
      <p>{book.author}</p>
      <div className="line">
        <strong>{money(book.price)}</strong>
        {add && (
          <button
            aria-label={"Agregar " + book.title}
            disabled={!book.stock}
            onClick={() => add(book)}
          >
            {book.stock ? "＋ Agregar" : "Agotado"}
          </button>
        )}
      </div>
    </article>
  );
}
export function Receipt({ order }) {
  return (
    <article className="box">
      <small>
        Pedido #{order.id} · {new Date(order.createdAt).toLocaleString("es-CL")}
      </small>
      <h3>{order.status}</h3>
      <p>
        {order.customerEmail} · {order.delivery} · {order.payment}
      </p>
      {order.items.map((i) => (
        <p className="line" key={i.productId}>
          <span>
            {i.quantity} × {i.title}
          </span>
          {money(i.subtotal)}
        </p>
      ))}
      <hr />
      <strong>Total {money(order.total)}</strong>{" "}
      <button className="light noPrint" onClick={() => window.print()}>
        Imprimir resumen
      </button>
    </article>
  );
}
