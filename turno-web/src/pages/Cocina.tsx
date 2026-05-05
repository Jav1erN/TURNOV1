import { useEffect, useState, useCallback } from "react";
import { getPedidos, cambiarEstado } from "../services/pedidoService";

// ─── Tipos ───────────────────────────────────────────────────────────────────
type Estado = "Pendiente" | "EnPreparacion" | "Listo";

type Item = {
  producto: string;
  cantidad: number;
  precio: number;
  imagenUrl: string; // debe venir como URL completa: http://localhost:5080/images/xxx.jpg
};

type Pedido = {
  pedidoId: number;
  mesaId: number;
  estado: Estado;
  fecha: string;
  items: Item[];
  total: number;
};

// ─── Utilidades de tiempo ─────────────────────────────────────────────────────
const parseFechaSegura = (fecha: string): Date | null => {
  if (!fecha) return null;
  const normalizada = fecha.trim().replace(" ", "T");
  const d = new Date(normalizada);
  return isNaN(d.getTime()) ? null : d;
};

const calcularMinutos = (fecha: string): number => {
  const f = parseFechaSegura(fecha);
  if (!f) return 0;
  return Math.max(0, Math.floor((Date.now() - f.getTime()) / 60000));
};

const formatearTiempo = (min: number): string => {
  if (min < 1) return "< 1 min";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
};

// ─── Configuración visual por estado ─────────────────────────────────────────
const ESTADO_CONFIG: Record<Estado, { color: string; label: string; emoji: string }> = {
  Pendiente:     { color: "#ff9800", label: "Pendiente",      emoji: "🟠" },
  EnPreparacion: { color: "#2196f3", label: "En Preparación", emoji: "🔵" },
  Listo:         { color: "#4caf50", label: "Listo",          emoji: "🟢" },
};

const PRIORIDAD: Record<Estado, number> = {
  Pendiente: 1,
  EnPreparacion: 2,
  Listo: 3,
};

// ─── Componente ───────────────────────────────────────────────────────────────
export default function Cocina() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const data = await getPedidos();
      setPedidos(data as Pedido[]);
      setError(null);
    } catch (e) {
      console.error("Error cargando pedidos:", e);
      setError("No se pudo cargar los pedidos. Reintentando...");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const interval = setInterval(cargar, 5000);
    return () => clearInterval(interval);
  }, [cargar]);

  const actualizarEstado = async (id: number, estado: Estado) => {
    try {
      await cambiarEstado(id, estado);
      await cargar();
    } catch (e) {
      console.error("Error cambiando estado:", e);
    }
  };

  const pedidosOrdenados = [...pedidos].sort(
    (a, b) => PRIORIDAD[a.estado] - PRIORIDAD[b.estado]
  );

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <h2 style={styles.titulo}>🍽️ KDS — Cocina</h2>
        <div style={styles.badges}>
          {(Object.keys(ESTADO_CONFIG) as Estado[]).map((e) => {
            const count = pedidos.filter((p) => p.estado === e).length;
            return (
              <span
                key={e}
                style={{
                  ...styles.badge,
                  borderColor: ESTADO_CONFIG[e].color,
                  color: ESTADO_CONFIG[e].color,
                }}
              >
                {ESTADO_CONFIG[e].emoji} {ESTADO_CONFIG[e].label}: {count}
              </span>
            );
          })}
        </div>
      </div>

      {/* ESTADOS */}
      {cargando && <p style={styles.mensaje}>⏳ Cargando pedidos...</p>}
      {error && <p style={{ ...styles.mensaje, color: "#f44336" }}>{error}</p>}
      {!cargando && pedidos.length === 0 && (
        <p style={styles.mensaje}>✅ No hay pedidos pendientes</p>
      )}

      {/* GRID */}
      <div style={styles.grid}>
        {pedidosOrdenados.map((p) => {
          const cfg = ESTADO_CONFIG[p.estado];
          const min = calcularMinutos(p.fecha);
          const tiempo = formatearTiempo(min);
          const urgente = min > 15 && p.estado !== "Listo";

          return (
            <div
              key={p.pedidoId}
              style={{
                ...styles.card,
                borderColor: cfg.color,
                boxShadow: urgente
                  ? `0 0 16px ${cfg.color}55`
                  : "0 2px 8px rgba(0,0,0,0.4)",
              }}
            >
              {/* HEADER CARD */}
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.mesa}>Mesa {p.mesaId}</h3>
                  <p style={styles.pedidoId}>Pedido #{p.pedidoId}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ ...styles.estadoBadge, background: cfg.color }}>
                    {cfg.label}
                  </span>
                  <p
                    style={{
                      ...styles.tiempo,
                      color: urgente ? "#f44336" : "#aaa",
                    }}
                  >
                    ⏱️ {tiempo} {urgente ? "⚠️" : ""}
                  </p>
                </div>
              </div>

              {/* ITEMS */}
              <div style={styles.items}>
                {p.items.map((item, idx) => (
                  <div key={idx} style={styles.item}>
                    <img
                      src={item.imagenUrl}
                      alt={item.producto}
                      style={styles.itemImg}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          "/images/default.jpg";
                      }}
                    />
                    <div style={styles.itemInfo}>
                      <span style={styles.itemNombre}>{item.producto}</span>
                      <span style={styles.itemCantidad}>× {item.cantidad}</span>
                    </div>
                    <span style={styles.itemPrecio}>
                      S/ {(item.precio * item.cantidad).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* FOOTER */}
              <div style={styles.cardFooter}>
                <p style={styles.total}>Total: S/ {p.total.toFixed(2)}</p>
                <div style={styles.botones}>
                  <button
                    disabled={p.estado !== "Pendiente"}
                    style={{
                      ...styles.boton,
                      background: p.estado !== "Pendiente" ? "#333" : "#2196f3",
                      cursor: p.estado !== "Pendiente" ? "not-allowed" : "pointer",
                      opacity: p.estado !== "Pendiente" ? 0.5 : 1,
                    }}
                    onClick={() => actualizarEstado(p.pedidoId, "EnPreparacion")}
                  >
                    🔵 Preparar
                  </button>

                  <button
                    disabled={p.estado === "Listo"}
                    style={{
                      ...styles.boton,
                      background: p.estado === "Listo" ? "#333" : "#4caf50",
                      cursor: p.estado === "Listo" ? "not-allowed" : "pointer",
                      opacity: p.estado === "Listo" ? 0.5 : 1,
                    }}
                    onClick={() => actualizarEstado(p.pedidoId, "Listo")}
                  >
                    🟢 Listo
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: 24,
    background: "#111",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  titulo: {
    color: "white",
    margin: 0,
    fontSize: 24,
    fontWeight: 700,
  },
  badges: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  badge: {
    border: "1.5px solid",
    borderRadius: 20,
    padding: "4px 12px",
    fontSize: 13,
    fontWeight: 600,
    background: "transparent",
  },
  mensaje: {
    color: "#aaa",
    fontSize: 15,
    marginBottom: 16,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 16,
  },
  card: {
    background: "#1e1e1e",
    color: "white",
    borderRadius: 14,
    padding: 16,
    border: "2.5px solid",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  mesa: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
  },
  pedidoId: {
    margin: "4px 0 0",
    fontSize: 12,
    color: "#888",
  },
  estadoBadge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    color: "white",
  },
  tiempo: {
    margin: "6px 0 0",
    fontSize: 12,
    fontWeight: 600,
  },
  items: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    borderTop: "1px solid #333",
    paddingTop: 10,
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  itemImg: {
    width: 48,
    height: 48,
    objectFit: "cover",
    borderRadius: 8,
    flexShrink: 0,
    background: "#333",
  },
  itemInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  itemNombre: {
    fontSize: 14,
    fontWeight: 500,
  },
  itemCantidad: {
    fontSize: 12,
    color: "#888",
  },
  itemPrecio: {
    fontSize: 13,
    color: "#ccc",
    whiteSpace: "nowrap",
  },
  cardFooter: {
    borderTop: "1px solid #333",
    paddingTop: 10,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  total: {
    margin: 0,
    fontWeight: 700,
    fontSize: 15,
  },
  botones: {
    display: "flex",
    gap: 8,
  },
  boton: {
    flex: 1,
    color: "white",
    border: "none",
    padding: "9px 0",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
  },
};