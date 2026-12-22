export const host = import.meta.env.VITE_API || "http://localhost:9090";
export const euros = (n) => Number(n).toLocaleString("es-ES") + " €";
export const user = "/usuarios/user/";
export async function api(path, token, body, method) {
  const r = await fetch(host + "/api" + path, {
    method: method || (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json", "x-token": token || "" },
    body: JSON.stringify(body),
  });
  const d = await r.json();
  if (!r.ok)
    throw Error(d.error || d.msg || d.errors?.[0]?.msg || "Revisa los datos");
  return d;
}
