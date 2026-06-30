import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/Cocina.css";

type EstadoPlato = "Pendiente" | "EnPreparacion" | "Listo";

type PlatoEnCocina = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagenUrl?: string;
  estado: EstadoPlato;
};

const platosDemo: PlatoEnCocina[] = [
  {
    id: "demo-1",
    nombre: "Pizza Pepperoni",
    descripcion: "Pizza con salsa de tomate, queso y pepperoni",
    precio: 24,
    categoria: "platos",
    imagenUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
    estado: "Pendiente",
  },
  {
    id: "demo-2",
    nombre: "Coca Cola",
    descripcion: "Bebida refrescante de 500 ml",
    precio: 6,
    categoria: "bebidas",
    imagenUrl: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97",
    estado: "EnPreparacion",
  },
];

const ESTADO_CONFIG: Record<EstadoPlato, { color: string; label: string }> = {
  Pendiente: { color: "#ff9800", label: "Pendiente" },
  EnPreparacion: { color: "#2196f3", label: "En preparación" },
  Listo: { color: "#4caf50", label: "Listo" },
};

const PRIORIDAD: Record<EstadoPlato, number> = {
  Pendiente: 1,
  EnPreparacion: 2,
  Listo: 3,
};

export default function Cocina() {
  const navigate = useNavigate();
  const [platos, setPlatos] = useState<PlatoEnCocina[]>([]);

  useEffect(() => {
    try {
      const guardados = localStorage.getItem("kitchenPlates");
      if (guardados) {
        const data = JSON.parse(guardados) as PlatoEnCocina[];
        setPlatos(data.length > 0 ? data : platosDemo);
      } else {
        setPlatos(platosDemo);
      }
    } catch (error) {
      console.error("Error cargando platos en cocina", error);
      setPlatos(platosDemo);
    }
  }, []);

  const cambiarEstadoPlato = (id: string, nuevoEstado: EstadoPlato) => {
    const actualizados = platos.map((plato) => (plato.id === id ? { ...plato, estado: nuevoEstado } : plato));
    setPlatos(actualizados);

    try {
      localStorage.setItem("kitchenPlates", JSON.stringify(actualizados));
    } catch (error) {
      console.error("No se pudo guardar el cambio de estado", error);
    }
  };

  const platosOrdenados = useMemo(() => [...platos].sort((a, b) => PRIORIDAD[a.estado] - PRIORIDAD[b.estado]), [platos]);

  return (
    <div className="cocina-page">
      <div className="cocina-header">
        <div>
          <h2 className="cocina-title">🍽️ Cocina</h2>
          <p className="cocina-subtitle">Revisa los platos creados y cambia su estado en tiempo real.</p>
        </div>

        <div className="cocina-actions">
          <button className="cocina-btn" onClick={() => navigate("/admin/crear-producto")}>Crear producto</button>
          <button className="cocina-btn-secondary" onClick={() => navigate("/admin/register")}>Registrar restaurante</button>
        </div>
      </div>

      {platosOrdenados.length === 0 ? (
        <div className="cocina-empty">Aún no hay platos para mostrar.</div>
      ) : (
        <div className="cocina-grid">
          {platosOrdenados.map((plato) => {
            const cfg = ESTADO_CONFIG[plato.estado];
            return (
              <div key={plato.id} className="cocina-card">
                <div className="cocina-card-head">
                  <div>
                    <h3 className="cocina-card-title">{plato.nombre}</h3>
                  </div>
                  <span className="cocina-badge" style={{ background: cfg.color }}>{cfg.label}</span>
                </div>

                <div className="cocina-chip-row">
                  <span className="cocina-chip">{plato.categoria}</span>
                  <span className="cocina-chip">{plato.precio.toFixed(2)} SOL</span>
                </div>

                <p className="cocina-desc">{plato.descripcion}</p>
                <p className="cocina-price">S/ {plato.precio.toFixed(2)}</p>

                <div className="cocina-status-actions">
                  <button
                    className="cocina-status-btn"
                    style={{ background: plato.estado === "Pendiente" ? "#ff9800" : "#2f2f2f" }}
                    onClick={() => cambiarEstadoPlato(plato.id, "Pendiente")}
                  >
                    Pendiente
                  </button>
                  <button
                    className="cocina-status-btn"
                    style={{ background: plato.estado === "EnPreparacion" ? "#2196f3" : "#2f2f2f" }}
                    onClick={() => cambiarEstadoPlato(plato.id, "EnPreparacion")}
                  >
                    Preparando
                  </button>
                  <button
                    className="cocina-status-btn"
                    style={{ background: plato.estado === "Listo" ? "#4caf50" : "#2f2f2f" }}
                    onClick={() => cambiarEstadoPlato(plato.id, "Listo")}
                  >
                    Listo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
