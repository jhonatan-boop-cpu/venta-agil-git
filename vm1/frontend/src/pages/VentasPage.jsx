import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import { listarClientes } from "../api/clientesApi";
import { listarProductos } from "../api/productosApi";
import { listarVentas, registrarVenta } from "../api/ventasApi";

export default function VentasPage() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [form, setForm] = useState({ cliente_id: "", producto_id: "", cantidad: 1 });
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const cargarTodo = async () => {
    try {
      const [c, p, v] = await Promise.all([
        listarClientes(),
        listarProductos(),
        listarVentas(),
      ]);
      setClientes(c);
      setProductos(p);
      setVentas(v);
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registrarVenta({
        cliente_id: Number(form.cliente_id),
        producto_id: Number(form.producto_id),
        cantidad: Number(form.cantidad),
      });
      setAlerta({ tipo: "success", mensaje: "Venta registrada y stock actualizado." });
      setForm({ cliente_id: "", producto_id: "", cantidad: 1 });
      cargarTodo();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  return (
    <div>
      <h4 className="mb-3">Registro de Ventas</h4>
      <AlertMessage
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h6 className="card-title">Nueva Venta</h6>
          <form onSubmit={handleSubmit} className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Cliente</label>
              <select
                className="form-select"
                required
                value={form.cliente_id}
                onChange={(e) => setForm({ ...form, cliente_id: e.target.value })}
              >
                <option value="">Seleccionar cliente...</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.documento})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Producto</label>
              <select
                className="form-select"
                required
                value={form.producto_id}
                onChange={(e) => setForm({ ...form, producto_id: e.target.value })}
              >
                <option value="">Seleccionar producto...</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} — Bs. {Number(p.precio).toFixed(2)} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Cantidad</label>
              <input
                type="number"
                min="1"
                className="form-control"
                required
                value={form.cantidad}
                onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <button className="btn btn-success w-100" type="submit">
                Registrar Venta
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
                <th>Cliente</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th className="text-end">Cantidad</th>
                <th className="text-end">P. Unitario</th>
                <th className="text-end">Total (Bs.)</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center text-muted py-3">
                    No hay ventas registradas.
                  </td>
                </tr>
              ) : (
                ventas.map((v) => (
                  <tr key={v.id}>
                    <td>{v.id}</td>
                    <td>{v.cliente_nombre || v.cliente_id}</td>
                    <td>{v.producto_nombre || v.producto_id}</td>
                    <td>{v.producto_categoria || "—"}</td>
                    <td className="text-end">{v.cantidad}</td>
                    <td className="text-end">{Number(v.precio_unitario).toFixed(2)}</td>
                    <td className="text-end fw-bold">{Number(v.total).toFixed(2)}</td>
                    <td>{v.fecha ? new Date(v.fecha).toLocaleString() : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
