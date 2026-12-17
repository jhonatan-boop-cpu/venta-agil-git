import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import ReporteDetalleModal from "../components/ReporteDetalleModal";
import { listarReportes, obtenerReporte, solicitarReporte } from "../api/reportesApi";

const TIPOS_REPORTE = [
  { value: "ventas_por_categoria", label: "Ventas por categoría" },
  { value: "top_productos", label: "Top productos más vendidos" },
  { value: "resumen_financiero", label: "Resumen financiero general" },
  { value: "stock_critico", label: "Productos con stock crítico" },
];

const BADGE_ESTADO = {
  PENDIENTE: "bg-secondary",
  PROCESANDO: "bg-warning text-dark",
  FINALIZADO: "bg-success",
  ERROR: "bg-danger",
};

export default function ReportesPage() {
  const [reportes, setReportes] = useState([]);
  const [tipo, setTipo] = useState("ventas_por_categoria");
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [seleccionado, setSeleccionado] = useState(null);

  const cargar = async () => {
    try {
      const data = await listarReportes();
      setReportes(data);
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  useEffect(() => {
    cargar();
    const timer = setInterval(cargar, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSolicitar = async (e) => {
    e.preventDefault();
    try {
      const creado = await solicitarReporte(tipo);
      setAlerta({
        tipo: "info",
        mensaje: `Reporte #${creado.id} enviado a la cola de RabbitMQ (estado: ${creado.estado}).`,
      });
      cargar();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  const verDetalle = async (id) => {
    try {
      const data = await obtenerReporte(id);
      setSeleccionado(data);
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Reportes Asíncronos (RabbitMQ + Workers)</h4>
        <button className="btn btn-sm btn-outline-secondary" onClick={cargar}>
          Actualizar ahora
        </button>
      </div>

      <AlertMessage
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSolicitar} className="row g-2 align-items-end">
            <div className="col-md-8">
              <label className="form-label">Tipo de reporte</label>
              <select
                className="form-select"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                {TIPOS_REPORTE.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <button className="btn btn-primary w-100" type="submit">
                Solicitar reporte
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Worker</th>
                <th className="text-end">Duración</th>
                <th>Finalizado</th>
                <th className="text-end">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {reportes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-3">
                    No hay solicitudes de reportes todavía.
                  </td>
                </tr>
              ) : (
                reportes.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>{r.tipo_reporte}</td>
                    <td>
                      <span className={`badge ${BADGE_ESTADO[r.estado] || "bg-secondary"}`}>
                        {r.estado}
                      </span>
                    </td>
                    <td>{r.worker_id || "—"}</td>
                    <td className="text-end">{r.tiempo_ms != null ? `${r.tiempo_ms} ms` : "—"}</td>
                    <td>{r.finalizado_en ? new Date(r.finalizado_en).toLocaleString() : "—"}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => verDetalle(r.id)}
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReporteDetalleModal reporte={seleccionado} onClose={() => setSeleccionado(null)} />
    </div>
  );
}
