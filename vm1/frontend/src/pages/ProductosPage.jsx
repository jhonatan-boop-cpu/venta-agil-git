import { useEffect, useState } from "react";
import AlertMessage from "../components/AlertMessage";
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  listarProductos,
} from "../api/productosApi";

const INITIAL = { nombre: "", categoria: "", precio: "", stock: "" };

export default function ProductosPage() {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(INITIAL);
  const [editId, setEditId] = useState(null);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const cargar = async () => {
    try {
      const data = await listarProductos();
      setProductos(data);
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
      categoria: form.categoria.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
    };
    try {
      if (editId) {
        await actualizarProducto(editId, payload);
        setAlerta({ tipo: "success", mensaje: "Producto actualizado correctamente." });
      } else {
        await crearProducto(payload);
        setAlerta({ tipo: "success", mensaje: "Producto registrado correctamente." });
      }
      setForm(INITIAL);
      setEditId(null);
      cargar();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  const iniciarEdicion = (p) => {
    setEditId(p.id);
    setForm({
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      stock: p.stock,
    });
  };

  const handleEliminar = async (id) => {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await eliminarProducto(id);
      setAlerta({ tipo: "success", mensaje: "Producto eliminado." });
      cargar();
    } catch (err) {
      setAlerta({ tipo: "danger", mensaje: err.message });
    }
  };

  return (
    <div>
      <h4 className="mb-3">Gestión de Productos</h4>
      <AlertMessage
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h6 className="card-title">{editId ? `Editar Producto #${editId}` : "Nuevo Producto"}</h6>
          <form onSubmit={handleSubmit} className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Nombre</label>
              <input
                className="form-control"
                required
                minLength={2}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Categoría</label>
              <input
                className="form-control"
                required
                minLength={2}
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Precio (Bs.)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                required
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
              />
            </div>
            <div className="col-md-1">
              <label className="form-label">Stock</label>
              <input
                type="number"
                min="0"
                className="form-control"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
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
                <th>Categoría</th>
                <th className="text-end">Precio</th>
                <th className="text-end">Stock</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    No hay productos registrados.
                  </td>
                </tr>
              ) : (
                productos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td className="text-end">{Number(p.precio).toFixed(2)}</td>
                    <td className="text-end">
                      <span className={`badge ${p.stock <= 5 ? "bg-danger" : "bg-success"}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => iniciarEdicion(p)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleEliminar(p.id)}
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
