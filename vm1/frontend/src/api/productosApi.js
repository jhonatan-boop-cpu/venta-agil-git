import { apiRequest } from "./client";

export const listarProductos = () => apiRequest("/api/productos");
export const crearProducto = (payload) =>
  apiRequest("/api/productos", { method: "POST", body: JSON.stringify(payload) });
export const actualizarProducto = (id, payload) =>
  apiRequest(`/api/productos/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const eliminarProducto = (id) =>
  apiRequest(`/api/productos/${id}`, { method: "DELETE" });
