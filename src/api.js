// El JWT vive en memoria. Una sola renovación atiende solicitudes simultáneas.
let token,
  pending,
  changed = () => {};
export function observe(fn) {
  changed = fn;
}
function session(data) {
  token = data?.accessToken;
  changed(data?.user ?? null);
  return data;
}
export function refresh() {
  return (pending ??= request("/auth/refresh", "POST", undefined, false)
    .then(session)
    .catch((e) => {
      session(null);
      throw e;
    })
    .finally(() => (pending = null)));
}
export async function request(path, method = "GET", body, retry = true) {
  const auth = path.startsWith("/auth/");
  const sentToken = token;
  const res = await fetch("/api/v1" + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(!auth && token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (res.status === 401 && retry && !auth && token) {
    if (sentToken === token) await refresh();
    return request(path, method, body, false);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw Error(
      data?.error ||
        {
          401: "Inicia sesión nuevamente.",
          403: "Tu perfil no tiene permiso.",
          409: "Registro duplicado o con datos asociados.",
        }[res.status] ||
        "No se pudo completar la operación (" + res.status + ").",
    );
  if (path === "/auth/login" || path === "/auth/logout") session(data);
  return data;
}
