import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/RegisterRestaurante.css";

export default function RegisterRestaurante() {
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const navigate = useNavigate();

  const handleRegister = () => {
    if (!nombre.trim()) {
      alert("Ingrese el nombre del restaurante");
      return;
    }

    const data = { nombre: nombre.trim(), direccion: direccion.trim() };

    localStorage.setItem("restaurantInfo", JSON.stringify(data));
    localStorage.setItem("role", "admin");
    localStorage.setItem("restaurantRegistered", "true");

    navigate("/admin/cocina");
  };

  return (
    <div className="admin-page">
      <div className="admin-card">
        <h2 className="admin-title">Registrar Restaurante</h2>
        <p className="admin-subtitle">Al registrarte, se establecerá tu rol como administrador en este dispositivo.</p>

        <div className="form-group">
          <input
            className="input"
            placeholder="Nombre del restaurante"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        <div className="form-group">
          <input
            className="input"
            placeholder="Dirección (opcional)"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </div>

        <div style={{ marginTop: 6 }}>
          <button className="btn-primary" onClick={handleRegister}>Registrar</button>
        </div>
      </div>
    </div>
  );
}
