export default function AlertMessage({ tipo, mensaje, onClose }) {
  if (!mensaje) return null;
  return (
    <div className={`alert alert-${tipo} alert-dismissible fade show`} role="alert">
      {mensaje}
      {onClose && (
        <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar" />
      )}
    </div>
  );
}
