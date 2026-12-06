import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Card } from "../shop";
import { Profile, Field } from "../forms";
describe("Compra y validaciones", () => {
  it("agrega el producto correcto", () => {
    const add = vi.fn(),
      book = {
        id: 1,
        title: "Libro",
        price: 5000,
        stock: 2,
        category: { name: "Arte" },
      };
    render(
      <MemoryRouter>
        <Card book={book} add={add} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(add).toHaveBeenCalledWith(book);
  });
  it("rechaza un RUN con dígito incorrecto", () => {
    render(<Profile />);
    const r = screen.getByLabelText(/RUN/);
    fireEvent.input(r, { target: { value: "123456786" } });
    expect(r).toBeInvalid();
    fireEvent.input(r, { target: { value: "123456785" } });
    expect(r).toBeValid();
  });
  it("rechaza correo externo", () => {
    render(<Field name="email" label="Correo" />);
    const e = screen.getByLabelText("Correo");
    fireEvent.input(e, { target: { value: "a@otro.cl" } });
    expect(e).toBeInvalid();
  });
});
