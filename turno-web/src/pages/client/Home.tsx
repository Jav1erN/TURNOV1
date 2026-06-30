import { useNavigate } from "react-router-dom";
import "../../styles/Home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-content">
        <h1 className="app-title">TURNO</h1>
        <p className="restaurant-name">Restaurante Gourmet</p>
        <p className="tagline">¡Bienvenido! Selecciona tus platos favoritos</p>
        
        <button 
          className="menu-button"
          onClick={() => navigate("/menu")}
        >
          Ver Menú
        </button>
      </div>
    </div>
  );
}
