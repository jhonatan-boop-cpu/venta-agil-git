import { apiRequest } from "./client";

export const listarReportes = () => apiRequest("/api/reportes");
export const obtenerReporte = (id) => apiRequest(`/api/reportes/${id}`);
export const solicitarReporte = (tipo_reporte, parametros = {}) =>
  apiRequest("/api/reportes", {
    method: "POST",
    body: JSON.stringify({ tipo_reporte, parametros }),
  });
