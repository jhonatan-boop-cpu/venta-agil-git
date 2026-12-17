const TABS = [
  { key: "productos", label: "Productos" },
  { key: "clientes", label: "Clientes" },
  { key: "ventas", label: "Ventas" },
  { key: "reportes", label: "Reportes" },
];

export default function Navbar({ vista, onCambiarVista }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <span className="navbar-brand fw-bold">VentaÁgil</span>
        <div className="navbar-nav flex-row gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`btn btn-sm ${
                vista === tab.key ? "btn-primary" : "btn-outline-light"
              }`}
              onClick={() => onCambiarVista(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
