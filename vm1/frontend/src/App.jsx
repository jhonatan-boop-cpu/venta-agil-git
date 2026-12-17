import { useState } from "react";
import Navbar from "./components/Navbar";
import ProductosPage from "./pages/ProductosPage";
import ClientesPage from "./pages/ClientesPage";
import VentasPage from "./pages/VentasPage";
import ReportesPage from "./pages/ReportesPage";

export default function App() {
  const [vista, setVista] = useState("productos");

  return (
    <>
      <Navbar vista={vista} onCambiarVista={setVista} />
      <main className="container py-4">
        {vista === "productos" && <ProductosPage />}
        {vista === "clientes" && <ClientesPage />}
        {vista === "ventas" && <VentasPage />}
        {vista === "reportes" && <ReportesPage />}
      </main>
    </>
  );
}
