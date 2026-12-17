import { apiRequest } from "./client";

export const listarClientes = () => apiRequest("/api/clientes");
export const crearCliente = (payload) =>
  apiRequest("/api/clientes", { method: "POST", body: JSON.stringify(payload) });
export const actualizarCliente = (id, payload) =>
  apiRequest(`/api/clientes/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const eliminarCliente = (id) =>
  apiRequest(`/api/clientes/${id}`, { method: "DELETE" });
