export default function ReporteDetalleModal({ reporte, onClose }) {
  if (!reporte) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Reporte #{reporte.id} — {reporte.tipo_reporte}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <div className="row g-2 mb-3 small">
              <div className="col-md-4"><strong>Estado:</strong> {reporte.estado}</div>
              <div className="col-md-4"><strong>Worker:</strong> {reporte.worker_id || "—"}</div>
              <div className="col-md-4">
                <strong>Duración:</strong> {reporte.tiempo_ms != null ? `${reporte.tiempo_ms} ms` : "—"}
              </div>
              <div className="col-md-6">
                <strong>Inicio:</strong>{" "}
                {reporte.inicio_en ? new Date(reporte.inicio_en).toLocaleString() : "—"}
              </div>
              <div className="col-md-6">
                <strong>Finalizado:</strong>{" "}
                {reporte.finalizado_en ? new Date(reporte.finalizado_en).toLocaleString() : "—"}
              </div>
            </div>

            {reporte.error_mensaje && (
              <div className="alert alert-danger">{reporte.error_mensaje}</div>
            )}

            <h6 className="fw-bold">Resultado</h6>
            <pre className="bg-light border rounded p-3 mb-0" style={{ maxHeight: "360px", overflow: "auto" }}>
              {reporte.resultado_json
                ? JSON.stringify(reporte.resultado_json, null, 2)
                : "Sin resultado todavía."}
            </pre>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
