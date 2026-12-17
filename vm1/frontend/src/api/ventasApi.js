import { apiRequest } from "./client";

export const listarVentas = () => apiRequest("/api/ventas");
export const registrarVenta = (payload) =>
  apiRequest("/api/ventas", { method: "POST", body: JSON.stringify(payload) });
