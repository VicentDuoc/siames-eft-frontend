import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { MemoryRouter } from "react-router-dom";
import { Card, Receipt } from "../src/shop";
import { Profile } from "../src/forms";
describe("Tienda Siamés en navegador", () => {
  let host, root;
  const book = {
    id: 7,
    title: "Novela",
    category: { name: "Ficción" },
    author: "Ana",
    price: 12500,
    stock: 1,
  };
  beforeEach(() => {
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    root.unmount();
    host.remove();
  });
  function show(node) {
    flushSync(() => root.render(<MemoryRouter>{node}</MemoryRouter>));
  }
  it("envía el producto seleccionado al carrito", () => {
    const add = jasmine.createSpy();
    show(<Card book={book} add={add} />);
    host.querySelector("button").click();
    expect(add).toHaveBeenCalledOnceWith(book);
  });
  it("bloquea el botón sin stock", () => {
    show(<Card book={{ ...book, stock: 0 }} add={() => {}} />);
    expect(host.querySelector("button").disabled).toBeTrue();
  });
  it("enlaza el detalle por identificador", () => {
    show(<Card book={book} />);
    expect(host.querySelector("a").getAttribute("href")).toBe("/productos/7");
  });
  it("oculta compra en modo consulta", () => {
    show(<Card book={book} />);
    expect(host.querySelector("button")).toBeNull();
  });
  it("muestra total y cantidad del servidor", () => {
    show(
      <Receipt
        order={{
          id: 1,
          total: 25000,
          items: [
            { productId: 7, title: "Novela", quantity: 2, subtotal: 25000 },
          ],
        }}
      />,
    );
    expect(host.textContent).toContain("$25.000");
    expect(host.textContent).toContain("2 × Novela");
  });
  it("registro público sin selector de rol", () => {
    show(<Profile />);
    expect(host.querySelector("[name=role]")).toBeNull();
  });
  it("muestra Paine al elegir la Metropolitana", () => {
    show(<Profile />);
    let r = host.querySelector("[name=region]");
    r.value = "Región Metropolitana de Santiago";
    flushSync(() => r.dispatchEvent(new Event("change", { bubbles: true })));
    expect(host.querySelector("[name=commune]").textContent).toContain("Paine");
  });
});
