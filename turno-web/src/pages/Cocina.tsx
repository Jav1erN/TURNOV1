import { useEffect, useState, useCallback } from "react";
import { getPedidos, cambiarEstado } from "../services/pedidoService";


// ─── Tipos ───────────────────────────────────────────────────────────────────
type Estado = "Pendiente" | "EnPreparacion" | "Listo";

type Item = {
  producto: string;
  cantidad: number;
  precio: number;
  imagenUrl: string;
};

type Pedido = {
  pedidoId: number;
  mesaId: number;
  estado: Estado;
  fecha: string;
  items: Item[];
  total: number;
};

// ─── Datos DEMO ──────────────────────────────────────────────────────────────
const pedidosDemo: Pedido[] = [
  {
    pedidoId: 101,
    mesaId: 1,
    estado: "Pendiente",
    fecha: new Date().toISOString(),
    total: 48,
    items: [
      {
        producto: "Pizza Pepperoni",
        cantidad: 2,
        precio: 18,
        imagenUrl:
            "https://images.unsplash.com/photo-1513104890138-7c749659a591",
      },
      {
        producto: "Coca Cola",
        cantidad: 2,
        precio: 6,
        imagenUrl:
            "https://images.unsplash.com/photo-1622483767028-3f66f32aef97",
      },
    ],
  },

  {
    pedidoId: 102,
    mesaId: 3,
    estado: "EnPreparacion",
    fecha: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    total: 32,
    items: [
      {
        producto: "Hamburguesa BBQ",
        cantidad: 1,
        precio: 20,
        imagenUrl:
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
      },
      {
        producto: "Papas Fritas",
        cantidad: 1,
        precio: 12,
        imagenUrl:
            "https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
      },
    ],
  },

  {
    pedidoId: 103,
    mesaId: 5,
    estado: "Listo",
    fecha: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    total: 55,
    items: [
      {
        producto: "Lomo Saltado",
        cantidad: 1,
        precio: 35,
        imagenUrl:
            "https://images.unsplash.com/photo-1600891964092-4316c288032e",
      },
      {
        producto: "Inca Kola",
        cantidad: 2,
        precio: 10,
        imagenUrl:
            "https://images.unsplash.com/photo-1581006852262-e4307cf6283a",
      },
    ],
  },
];

// ─── Utilidades de tiempo ────────────────────────────────────────────────────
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

// ─── Configuración visual ────────────────────────────────────────────────────
const ESTADO_CONFIG: Record<
    Estado,
    { color: string; label: string; emoji: string }
> = {
  Pendiente: {
    color: "#ff9800",
    label: "Pendiente",
    emoji: "🟠",
  },

  EnPreparacion: {
    color: "#2196f3",
    label: "En Preparación",
    emoji: "🔵",
  },

  Listo: {
    color: "#4caf50",
    label: "Listo",
    emoji: "🟢",
  },
};

const PRIORIDAD: Record<Estado, number> = {
  Pendiente: 1,
  EnPreparacion: 2,
  Listo: 3,
};

// ─── Componente ──────────────────────────────────────────────────────────────
export default function Cocina() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const data = await getPedidos();

      if (!data || data.length === 0) {
        setPedidos(pedidosDemo);
      } else {
        setPedidos(data as Pedido[]);
      }

      setError(null);
    } catch (e) {
      console.error("Error cargando pedidos:", e);

      // Mostrar DEMO si falla API
      setPedidos(pedidosDemo);

      setError("Mostrando pedidos demo");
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

        {/* MENSAJES */}
        {cargando && (
            <p style={styles.mensaje}>⏳ Cargando pedidos...</p>
        )}

        {error && (
            <p style={{ ...styles.mensaje, color: "#f44336" }}>
              {error}
            </p>
        )}

        {!cargando && pedidos.length === 0 && (
            <p style={styles.mensaje}>
              ✅ No hay pedidos pendientes
            </p>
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
                      <h3 style={styles.mesa}>
                        Mesa {p.mesaId}
                      </h3>

                      <p style={styles.pedidoId}>
                        Pedido #{p.pedidoId}
                      </p>
                    </div>

                    <div style={{ textAlign: "right" }}>
                  <span
                      style={{
                        ...styles.estadoBadge,
                        background: cfg.color,
                      }}
                  >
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
                                (
                                    e.currentTarget as HTMLImageElement
                                ).src = "/images/default.jpg";
                              }}
                          />

                          <div style={styles.itemInfo}>
                      <span style={styles.itemNombre}>
                        {item.producto}
                      </span>

                            <span style={styles.itemCantidad}>
                        × {item.cantidad}
                      </span>
                          </div>

                          <span style={styles.itemPrecio}>
                      S/{" "}
                            {(item.precio * item.cantidad).toFixed(2)}
                    </span>
                        </div>
                    ))}
                  </div>

                  {/* FOOTER */}
                  <div style={styles.cardFooter}>
                    <p style={styles.total}>
                      Total: S/ {p.total.toFixed(2)}
                    </p>

                    <div style={styles.botones}>
                      <button
                          disabled={p.estado !== "Pendiente"}
                          style={{
                            ...styles.boton,
                            background:
                                p.estado !== "Pendiente"
                                    ? "#333"
                                    : "#2196f3",

                            cursor:
                                p.estado !== "Pendiente"
                                    ? "not-allowed"
                                    : "pointer",

                            opacity:
                                p.estado !== "Pendiente" ? 0.5 : 1,
                          }}
                          onClick={() =>
                              actualizarEstado(
                                  p.pedidoId,
                                  "EnPreparacion"
                              )
                          }
                      >
                        🔵 Preparar
                      </button>

                      <button
                          disabled={p.estado === "Listo"}
                          style={{
                            ...styles.boton,
                            background:
                                p.estado === "Listo"
                                    ? "#333"
                                    : "#4caf50",

                            cursor:
                                p.estado === "Listo"
                                    ? "not-allowed"
                                    : "pointer",

                            opacity:
                                p.estado === "Listo" ? 0.5 : 1,
                          }}
                          onClick={() =>
                              actualizarEstado(p.pedidoId, "Listo")
                          }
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

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: "20px",
    background: "#121212",
    minHeight: "100vh",
    color: "#fff",
    fontFamily: "Arial",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "10px",
  },

  titulo: {
    margin: 0,
    fontSize: "28px",
  },

  badges: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  badge: {
    border: "2px solid",
    padding: "6px 12px",
    borderRadius: "20px",
    fontWeight: "bold",
  },

  mensaje: {
    textAlign: "center",
    marginTop: "20px",
    fontSize: "18px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#1e1e1e",
    border: "3px solid",
    borderRadius: "16px",
    padding: "16px",
    transition: "0.3s",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "14px",
  },

  mesa: {
    margin: 0,
    fontSize: "22px",
  },

  pedidoId: {
    margin: 0,
    color: "#bbb",
  },

  estadoBadge: {
    padding: "6px 12px",
    borderRadius: "12px",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "14px",
  },

  tiempo: {
    marginTop: "6px",
    fontSize: "13px",
  },

  items: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginBottom: "16px",
  },

  item: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#2a2a2a",
    padding: "10px",
    borderRadius: "12px",
  },

  itemImg: {
    width: "60px",
    height: "60px",
    borderRadius: "10px",
    objectFit: "cover",
  },

  itemInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },

  itemNombre: {
    fontWeight: "bold",
  },

  itemCantidad: {
    color: "#bbb",
    fontSize: "14px",
  },

  itemPrecio: {
    fontWeight: "bold",
    color: "#4caf50",
  },

  cardFooter: {
    borderTop: "1px solid #333",
    paddingTop: "12px",
  },

  total: {
    marginBottom: "12px",
    fontSize: "18px",
    fontWeight: "bold",
  },

  botones: {
    display: "flex",
    gap: "10px",
  },

  boton: {
    flex: 1,
    border: "none",
    padding: "12px",
    borderRadius: "10px",
    color: "#fff",
    fontWeight: "bold",
    transition: "0.2s",
  },
};
