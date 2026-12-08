import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import App from "../App";
const category = { id: 1, name: "Novela" },
  book = {
    id: 1,
    title: "Título único",
    author: "Ana",
    isbn: "ABC",
    category,
    stock: 1,
    price: 12000,
  };
const order = {
  id: 3,
  status: "CREADA",
  createdAt: "2026-12-01",
  total: 12000,
  items: [{ productId: 1, title: book.title, quantity: 1, subtotal: 12000 }],
};
let role, orders;
beforeEach(() => {
  localStorage.clear();
  role = null;
  orders = [];
  vi.stubGlobal("scrollTo", () => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url, opts) => {
      const path = url.slice(7);
      if (path === "/orders" && opts.method === "POST") {
        orders = [order];
        return Response.json(order, { status: 201 });
      }
      if (path === "/auth/refresh" && !role)
        return Response.json({}, { status: 401 });
      return Response.json(
        {
          "/auth/refresh": {
            accessToken: "test",
            user: { role, id: 1, email: "test@gmail.com", displayName: "Ana" },
          },
          "/products": [book],
          "/categories": [category],
          "/orders": orders,
          "/admin/users": [],
          "/admin/messages": [],
          "/contact": { id: 5 },
        }[path] ?? {},
      );
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());
function open(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
async function click(t) {
  fireEvent.click(await screen.findByText(t));
}
it("busca sin tildes y abre la ficha", async () => {
  open("/");
  await click("Explorar catálogo →");
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "titulo" },
  });
  await click(book.title);
  expect(await screen.findByText("Agregar al carrito")).toBeVisible();
});
it("limita stock, guarda y quita unidades", async () => {
  open("/productos/1");
  await click("Agregar al carrito");
  await click("Agregar al carrito");
  expect(await screen.findByText(/No hay más unidades/)).toBeVisible();
  await click("Ver carrito");
  await click("Quitar");
  expect(JSON.parse(localStorage.siamesCart)[1]).toBe(0);
});
it("compra con despacho y limpia el carrito", async () => {
  role = "CLIENTE";
  localStorage.siamesCart = '{"1":1}';
  open("/pago");
  await screen.findByText("Confirmar pedido");
  fireEvent.change(screen.getAllByRole("combobox")[0], {
    target: { value: "envio" },
  });
  fireEvent.input(screen.getByLabelText(/Dirección completa/), {
    target: { value: "Paine 1" },
  });
  fireEvent.change(screen.getAllByRole("combobox")[1], {
    target: { value: "Tarjeta simulada" },
  });
  await click("Confirmar pedido");
  expect(await screen.findByText("Pedido confirmado")).toBeVisible();
  expect(localStorage.siamesCart).toBe("{}");
});
it("rechazo conserva carrito", async () => {
  role = "CLIENTE";
  localStorage.siamesCart = '{"1":1}';
  open("/pago");
  await screen.findByText("Confirmar pedido");
  fireEvent.change(screen.getAllByRole("combobox")[1], {
    target: { value: "Rechazar" },
  });
  await click("Confirmar pedido");
  expect(await screen.findByText("Pago rechazado")).toBeVisible();
  expect(orders).toHaveLength(0);
});
it("cliente no entra por URL al panel", async () => {
  role = "CLIENTE";
  open("/panel/users");
  expect(await screen.findByText("Ana")).toBeVisible();
  expect(screen.queryByText("Nuevo registro")).toBeNull();
});
it("vendedor consulta pedidos sin edición", async () => {
  role = "VENDEDOR";
  orders = [order];
  open("/panel/products");
  await screen.findByText(/Stock 1/);
  expect(screen.queryByText("Editar")).toBeNull();
  await click("Pedidos");
  expect(
    await screen.findByText(/#3 ·/, { selector: "summary" }),
  ).toBeInTheDocument();
});
it("administrador abre alta de producto y cancela", async () => {
  role = "ADMIN";
  open("/panel/inicio");
  await click("Productos");
  await click("Nuevo registro");
  expect(screen.getByLabelText("Título")).toBeVisible();
  await click("Cancelar");
  expect(screen.queryByLabelText("Título")).toBeNull();
});
it("contacto confirma el folio devuelto por la API", async () => {
  open("/contacto");
  fireEvent.input(await screen.findByLabelText("Nombre"), {
    target: { value: "Ana" },
  });
  fireEvent.input(screen.getByLabelText("Comentario"), {
    target: { value: "Hola" },
  });
  await click("Enviar consulta");
  await waitFor(() => expect(screen.getByText(/Consulta #5/)).toBeVisible());
});
it.each([
  ["/categorias", "Categorías"],
  ["/blog", "Diario Siamés"],
  ["/nosotros", "Sobre Siamés"],
  ["/terminos", "Condiciones de la tienda"],
  ["/registro", "Crear cuenta"],
  ["/login", "Iniciar sesión"],
])("abre %s", async (path, title) => {
  open(path);
  expect(await screen.findByRole("heading", { name: title })).toBeVisible();
});
it("administrador ve enlaces a los dos contratos independientes", async () => {
  role = "ADMIN";
  open("/panel/inicio");
  for (const [name, port] of [
    ["Identidad", 8081],
    ["Tienda", 8080],
  ])
    expect(
      await screen.findByText("Swagger de " + name + " ↗"),
    ).toHaveAttribute(
      "href",
      "http://127.0.0.1:" + port + "/swagger-ui/index.html",
    );
});
it("vendedor no ve herramientas administrativas", async () => {
  role = "VENDEDOR";
  open("/panel/products");
  await screen.findByText(/Stock 1/);
  expect(screen.queryByText("Comprobar conexión")).toBeNull();
});

it.each(["/registro", "/nosotros"])("ofrece el tutorial de registro en %s", async (path) => {
  open(path);
  fireEvent.click(await screen.findByText(/Cómo crear tu cuenta/));
  const video = screen.getByLabelText("Registro paso a paso");
  expect(video).toHaveAttribute("controls");
  expect(video.querySelector("source")).toHaveAttribute("src", "/registro.mp4");
  expect(screen.getByRole("link", { name: /Descargar el tutorial/ })).toHaveAttribute("href", "/registro.mp4");
});
