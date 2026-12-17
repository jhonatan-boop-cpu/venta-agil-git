import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import {
  actualizarCliente,
  crearCliente,
  eliminarCliente,
  listarClientes,
} from "../api/clientesApi";

const INITIAL = { nombre: "", documento: "", telefono: "", correo: "" };

export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(INITIAL);
  const [editId, setEditId] = useState(null);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const cargar = async () => {
    try {
      const data = await listarClientes();
      setClientes(data);
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: form.nombre.trim(),
      documento: form.documento.trim(),
      telefono: form.telefono.trim() || null,
      correo: form.correo.trim() || null,
    };
    try {
      if (editId) {
        await actualizarCliente(editId, payload);
        setAlerta({ tipo: "success", mensaje: "Cliente actualizado correctamente." });
      } else {
        await crearCliente(payload);
        setAlerta({ tipo: "success", mensaje: "Cliente registrado correctamente." });
      }
      setForm(INITIAL);
      setEditId(null);
      cargar();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  const iniciarEdicion = (c) => {
    setEditId(c.id);
    setForm({
      nombre: c.nombre,
      documento: c.documento,
      telefono: c.telefono || "",
      correo: c.correo || "",
    });
  };

  const handleEliminar = async (id) => {
    if (!confirm("¿Eliminar este cliente?")) return;
    try {
      await eliminarCliente(id);
      setAlerta({ tipo: "success", mensaje: "Cliente eliminado." });
      cargar();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  return (
    <div>
      <h4 className="mb-3">Gestión de Clientes</h4>
      <AlertMessage
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h6 className="card-title">{editId ? `Editar Cliente #${editId}` : "Nuevo Cliente"}</h6>
          <form onSubmit={handleSubmit} className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                required
                minLength={2}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Documento / CI</label>
              <input
                className="form-control"
                required
                minLength={3}
                value={form.documento}
                onChange={(e) => setForm({ ...form, documento: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Teléfono</label>
              <input
                className="form-control"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Correo</label>
              <input
                type="email"
                className="form-control"
                value={form.correo}
                onChange={(e) => setForm({ ...form, correo: e.target.value })}
              />
            </div>
            <div className="col-md-2 d-flex gap-1">
              <button className="btn btn-primary w-100" type="submit">
                {editId ? "Actualizar" : "Guardar"}
              </button>
              {editId && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setForm(INITIAL);
                  }}
                >
                  Cancelar
                </button>
              )}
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
                <th>Nombre</th>
                <th>Documento</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    No hay clientes registrados.
                  </td>
                </tr>
              ) : (
                clientes.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.nombre}</td>
                    <td>{c.documento}</td>
                    <td>{c.telefono || "—"}</td>
                    <td>{c.correo || "—"}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => iniciarEdicion(c)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleEliminar(c.id)}
                      >
                        Eliminar
                      </button>
                    </td>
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
