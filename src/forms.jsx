import { useState } from "react";
import zones from "./data/zonas.json";
import { rutValido } from "./utils/rut";
import { correoPermitido } from "./utils/validaciones";
export function Field({ label, choices, optional, multi, ...props }) {
  const [error, set] = useState("");
  function check(e) {
    const el = e.currentTarget,
      v = el.value.trim();
    let msg = "";
    if (el.required && !v) msg = "Completa este campo.";
    else if (
      el.name === "run" &&
      (!/^\d{6,8}[0-9kK]$/.test(v) || !rutValido(v))
    )
      msg = "Revisa el RUN y su dígito verificador.";
    else if (
      el.name === "email" &&
      v &&
      !el.readOnly &&
      !correoPermitido(v.toLowerCase()) &&
      !(
        el.dataset.login && /^(admin|cliente|vendedor)@siames[.]local$/i.test(v)
      )
    )
      msg = "Usa Gmail, Duoc o Profesor Duoc.";
    else if (el.name === "repeat" && v !== el.form.elements.password.value)
      msg = "Las contraseñas deben coincidir.";
    if (el.name === "password" && el.form?.elements.repeat?.value) {
      el.form.elements.repeat.dispatchEvent(
        new Event("input", { bubbles: true }),
      );
    }
    el.setCustomValidity(msg);
    set(el.validationMessage);
  }
  const p = {
    required: !optional,
    ...props,
    onInput: check,
    onBlur: check,
    onInvalid: check,
    "aria-invalid": !!error,
  };
  return (
    <label>
      {label}
      {choices ? (
        <select {...p}>
          <option value="">Selecciona</option>
          {choices.map((x) => (
            <option key={x.id ?? x} value={x.id ?? x}>
              {x.name ?? x}
            </option>
          ))}
        </select>
      ) : multi ? (
        <textarea {...p} />
      ) : (
        <input {...p} />
      )}
      {error && <span role="alert">{error}</span>}
    </label>
  );
}
export function Profile({ item = {}, admin = false }) {
  const [region, set] = useState(item.region || "");
  return (
    <>
      <Field
        label="RUN sin puntos ni guion"
        name="run"
        defaultValue={item.run}
        placeholder="123456785"
        maxLength={9}
      />
      <Field
        label="Nombre"
        name="displayName"
        autoComplete="given-name"
        defaultValue={item.displayName}
        maxLength={50}
      />
      <Field
        label="Apellidos"
        name="surname"
        autoComplete="family-name"
        defaultValue={item.surname}
        maxLength={100}
      />
      <Field
        label="Correo electrónico"
        type="email"
        name="email"
        maxLength={100}
        readOnly={!!item.id}
        defaultValue={item.email}
        autoComplete="email"
      />
      <Field
        label="Nacimiento (opcional)"
        name="birth"
        type="date"
        max={new Date().toISOString().slice(0, 10)}
        optional
        defaultValue={item.birth}
      />
      <Field
        label="Región"
        name="region"
        choices={Object.keys(zones)}
        value={region}
        onChange={(e) => set(e.target.value)}
      />
      <Field
        key={region}
        label="Comuna"
        name="commune"
        choices={zones[region] || []}
        defaultValue={region === item.region ? item.commune : ""}
      />
      <Field
        label="Dirección"
        name="address"
        autoComplete="street-address"
        defaultValue={item.address}
        maxLength={300}
      />
      {admin && (
        <Field
          label="Perfil"
          choices={["CLIENTE", "VENDEDOR", "ADMIN"]}
          name="role"
          defaultValue={item.role || "CLIENTE"}
        />
      )}
      {!item.id && (
        <>
          <Field
            label="Contraseña (8 a 10 caracteres)"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={10}
          />
          <Field
            label="Repetir contraseña"
            name="repeat"
            type="password"
            autoComplete="new-password"
          />
        </>
      )}
    </>
  );
}
export function ProductForm({ item: p, cats }) {
  return (
    <>
      <Field
        label="Título"
        name="title"
        defaultValue={p.title}
        maxLength={100}
      />
      <Field label="Autor o editorial" name="author" defaultValue={p.author} />
      <Field
        label="Código o ISBN"
        name="isbn"
        defaultValue={p.isbn}
        minLength={3}
        maxLength={32}
      />
      <Field
        label="Categoría"
        name="categoryId"
        choices={cats}
        defaultValue={p.category?.id}
      />
      <Field
        label="Precio en pesos"
        name="price"
        type="number"
        min="0"
        step=".01"
        defaultValue={p.price}
      />
      <Field
        label="Stock"
        name="stock"
        type="number"
        min="0"
        defaultValue={p.stock}
      />
      <Field
        optional
        label="Alerta de stock (opcional)"
        name="critical"
        type="number"
        min="0"
        defaultValue={p.critical ?? 5}
      />
      <Field
        optional
        label="Portada (URL HTTPS opcional)"
        name="image"
        defaultValue={p.image}
      />
      <Field
        optional
        multi
        label="Descripción (opcional)"
        name="description"
        maxLength={500}
        defaultValue={p.description}
      />
    </>
  );
}
