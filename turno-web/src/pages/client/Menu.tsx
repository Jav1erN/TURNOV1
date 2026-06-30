import { useState, useEffect, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { Producto } from "../../types/producto";
import "../../styles/Menu.css";
import { createPedido } from "../../services/pedidoService";
import { getProductos } from "../../services/productoService";

const PRODUCTOS_MOCK: Producto[] = [
  {
    id: 1,
    nombre: "Hamburguesa Clásica",
    descripcion: "Carne de res 200g con queso y verduras",
    precio: 12.99,
    imagenUrl: "https://via.placeholder.com/200?text=Hamburguesa",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 2,
    nombre: "Pechuga de Pollo",
    descripcion: "Pechuga a la mantequilla con ensalada fresca",
    precio: 14.99,
    imagenUrl: "https://via.placeholder.com/200?text=Pollo",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 3,
    nombre: "Pasta Carbonara",
    descripcion: "Pasta fresca con salsa de huevo y tocino",
    precio: 13.5,
    imagenUrl: "https://via.placeholder.com/200?text=Pasta",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 4,
    nombre: "Refresco Cola",
    descripcion: "Bebida refrescante 350ml",
    precio: 2.5,
    imagenUrl: "https://via.placeholder.com/200?text=Cola",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 5,
    nombre: "Agua Natural",
    descripcion: "Agua mineral 500ml",
    precio: 1.5,
    imagenUrl: "https://via.placeholder.com/200?text=Agua",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 6,
    nombre: "Jugo Natural",
    descripcion: "Jugo de naranja recién exprimido",
    precio: 3.99,
    imagenUrl: "https://via.placeholder.com/200?text=Jugo",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 7,
    nombre: "Papas Fritas",
    descripcion: "Papas crujientes con sal",
    precio: 3.0,
    imagenUrl: "https://via.placeholder.com/200?text=Papas",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 8,
    nombre: "Ensalada",
    descripcion: "Ensalada fresca con vinagreta",
    precio: 4.5,
    imagenUrl: "https://via.placeholder.com/200?text=Ensalada",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 9,
    nombre: "Salsa BBQ",
    descripcion: "Salsa BBQ casera",
    precio: 0.99,
    imagenUrl: "https://via.placeholder.com/200?text=Salsa",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
];

interface ItemPedido {
  producto: Producto;
  cantidad: number;
}

export default function Menu() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mesaParam = searchParams.get("mesa");
  const mesaId = mesaParam ? Number(mesaParam) : undefined;
  const [productos, setProductos] = useState<Producto[]>([]);
  const [pedido, setPedido] = useState<ItemPedido[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<"platos" | "bebidas" | "extras">("platos");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"banca-movil" | "billetera">("banca-movil");
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "success">("idle");
  const [paymentForm, setPaymentForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    documento: "",
    tarjeta: "",
    vencimiento: "",
    cvv: "",
    wallet: "",
  });

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const data = await getProductos();
        setProductos(data);
      } catch (e) {
        console.warn("No se pudo obtener productos del backend, usando mock:", e);
        setProductos(PRODUCTOS_MOCK);
      }
    };

    fetchProductos();
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "productos_updated_at") {
        // refetch productos
        getProductos()
          .then((data) => setProductos(data))
          .catch(() => setProductos(PRODUCTOS_MOCK));
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const getCategoriaProducto = (producto: Producto): string => {
    const platosPrincipales = ["Hamburguesa", "Pechuga", "Pasta"];
    const bebidas = ["Refresco", "Agua", "Jugo"];
    const extras = ["Papas", "Ensalada", "Salsa"];

    if (platosPrincipales.some((p) => producto.nombre.includes(p))) {
      return "platos";
    } else if (bebidas.some((b) => producto.nombre.includes(b))) {
      return "bebidas";
    } else if (extras.some((e) => producto.nombre.includes(e))) {
      return "extras";
    }
    return "platos";
  };

  const getProductosPorCategoria = (categoria: string) =>
    productos.filter((p) => getCategoriaProducto(p) === categoria);

  const agregarAlPedido = (producto: Producto) => {
    setPedido((prev) => {
      const existe = prev.find((item) => item.producto.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.producto.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const eliminarDelPedido = (productId: number) => {
    setPedido((prev) =>
      prev
        .map((item) =>
          item.producto.id === productId
            ? { ...item, cantidad: item.cantidad - 1 }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalPedido = pedido.reduce(
    (sum, item) => sum + item.producto.precio * item.cantidad,
    0
  );

  const [estadoPedido, setEstadoPedido] = useState<
    "Pendiente" | "En preparación" | "En camino a cocina"
  >("Pendiente");

  const agruparPorCategoria = (items: ItemPedido[]) => {
    const grupos: Record<string, ItemPedido[]> = { platos: [], bebidas: [], extras: [] };
    items.forEach((item) => {
      const cat = getCategoriaProducto(item.producto);
      if (!grupos[cat]) grupos[cat] = [];
      grupos[cat].push(item);
    });
    return grupos;
  };

  const gruposPedido = agruparPorCategoria(pedido);

  const subtotalCategoria = (categoria: string) =>
    (gruposPedido[categoria] || []).reduce(
      (s, it) => s + it.producto.precio * it.cantidad,
      0
    );

  const countCategoria = (categoria: string) =>
    (gruposPedido[categoria] || []).reduce((c, it) => c + it.cantidad, 0);

  const platosPorCategoria = getProductosPorCategoria(categoriaActiva);

  const handlePaymentInput = (field: keyof typeof paymentForm, value: string) => {
    setPaymentForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEnviarPedido = async (estadoDestino: "En preparación" | "En camino a cocina") => {
    try {
      const items = pedido.map((it) => ({ productoId: it.producto.id, cantidad: it.cantidad }));

      await createPedido({ mesaId, items, total: totalPedido });

      setEstadoPedido(estadoDestino);
      setPedido([]);
      setPaymentStatus("idle");
      setShowPaymentModal(true);
    } catch (e) {
      console.error(e);
      alert("Error al enviar pedido: " + (e as Error).message);
    }
  };

  const handlePaymentSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!paymentForm.nombre.trim() || !paymentForm.apellido.trim() || !paymentForm.email.trim() || !paymentForm.telefono.trim()) {
      alert("Completa tus datos personales");
      return;
    }

    if (paymentMethod === "banca-movil") {
      if (!paymentForm.tarjeta.trim() || !paymentForm.vencimiento.trim() || !paymentForm.cvv.trim()) {
        alert("Completa los datos de la tarjeta");
        return;
      }
    } else if (!paymentForm.wallet.trim()) {
      alert("Indica tu billetera digital");
      return;
    }

    setPaymentStatus("success");
  };

  return (
    <div className="menu-container">
      <header className="menu-header">
        <button className="back-button" onClick={() => navigate("/")}>
          ← Volver
        </button>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <h1>Menú TURNO</h1>
          {mesaId ? (
            <small>Mesa: {mesaId}</small>
          ) : (
            <small style={{ color: "#c00" }}>Mesa no especificada (usar QR)</small>
          )}
        </div>
      </header>

      <div className="menu-content">
        <section className="productos-section">
          <div className="categorias-tabs">
            <button
              className={`categoria-tab ${categoriaActiva === "platos" ? "active" : ""}`}
              onClick={() => setCategoriaActiva("platos")}
            >
              🍽️ Platos
            </button>
            <button
              className={`categoria-tab ${categoriaActiva === "bebidas" ? "active" : ""}`}
              onClick={() => setCategoriaActiva("bebidas")}
            >
              🥤 Bebidas
            </button>
            <button
              className={`categoria-tab ${categoriaActiva === "extras" ? "active" : ""}`}
              onClick={() => setCategoriaActiva("extras")}
            >
              ⭐ Extras
            </button>
          </div>

          <div className="productos-grid">
            {platosPorCategoria.length > 0 ? (
              platosPorCategoria.map((producto) => (
                <div key={producto.id} className="producto-card">
                  <img
                    src={producto.imagenUrl}
                    alt={producto.nombre}
                    className="producto-imagen"
                  />
                  <div className="producto-info">
                    <h3 className="producto-nombre">{producto.nombre}</h3>
                    <p className="producto-descripcion">{producto.descripcion}</p>
                    <div className="producto-footer">
                      <span className="producto-precio">${producto.precio.toFixed(2)}</span>
                      <button
                        className="btn-agregar"
                        onClick={() => agregarAlPedido(producto)}
                        disabled={!producto.disponible}
                      >
                        {producto.disponible ? "+" : "No disponible"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="sin-productos">No hay productos en esta categoría</p>
            )}
          </div>
        </section>

        <aside className="pedido-sidebar">
          <h2>Tu Pedido</h2>
          <div className="pedido-estado">
            <span className="estado-label">Estado:</span>
            <span className="estado-badge">{estadoPedido}</span>
          </div>

          {pedido.length > 0 ? (
            <>
              <div className="resumen-categorias">
                <div className="categoria-resumen">
                  <strong>Platos:</strong>
                  <span>{countCategoria("platos")} items</span>
                  <span>${subtotalCategoria("platos").toFixed(2)}</span>
                </div>
                <div className="categoria-resumen">
                  <strong>Bebidas:</strong>
                  <span>{countCategoria("bebidas")} items</span>
                  <span>${subtotalCategoria("bebidas").toFixed(2)}</span>
                </div>
                <div className="categoria-resumen">
                  <strong>Extras:</strong>
                  <span>{countCategoria("extras")} items</span>
                  <span>${subtotalCategoria("extras").toFixed(2)}</span>
                </div>
              </div>

              <div className="items-pedido">
                {Object.entries(gruposPedido).map(([cat, items]) => (
                  <div key={cat} className="categoria-block">
                    <h4 className="categoria-title">{cat.toUpperCase()}</h4>
                    {items.map((item) => (
                      <div key={item.producto.id} className="item-pedido">
                        <div className="item-detalles">
                          <p className="item-nombre">{item.producto.nombre}</p>
                          <p className="item-precio">
                            ${(item.producto.precio * item.cantidad).toFixed(2)}
                          </p>
                        </div>
                        <div className="item-controles">
                          <button
                            className="btn-menos"
                            onClick={() => eliminarDelPedido(item.producto.id)}
                          >
                            −
                          </button>
                          <span className="cantidad">{item.cantidad}</span>
                          <button
                            className="btn-mas"
                            onClick={() => agregarAlPedido(item.producto)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="total-pedido">
                <strong>Total: ${totalPedido.toFixed(2)}</strong>
              </div>

              <div className="pedido-actions">
                <button className="btn-confirmar" onClick={() => handleEnviarPedido("En preparación")}>
                  Confirmar Pedido
                </button>

                <button className="btn-confirmar" onClick={() => handleEnviarPedido("En camino a cocina")} style={{ marginTop: 8 }}>
                  Enviar a cocina
                </button>
              </div>
            </>
          ) : (
            <p className="pedido-vacio">Tu pedido está vacío</p>
          )}
        </aside>
      </div>

      {showPaymentModal && (
        <div className="payment-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
            <button className="payment-close" onClick={() => setShowPaymentModal(false)}>
              ×
            </button>

            <div className="payment-header">
              <h3>Metodo de pago</h3>
              <p>Tu pedido ya fue enviado a cocina. Completa los datos para finalizar el pago.</p>
            </div>

            {paymentStatus === "success" ? (
              <div className="payment-success">
                <h4>Pago simulado recibido ✅</h4>
                <p>El comprobante quedó registrado y el pedido sigue en proceso.</p>
                <button className="btn-confirmar" onClick={() => setShowPaymentModal(false)}>
                  Cerrar
                </button>
              </div>
            ) : (
              <form className="payment-form" onSubmit={handlePaymentSubmit}>
                <div className="payment-section">
                  <h4>Datos personales</h4>
                  <div className="payment-grid">
                    <input
                      className="payment-input"
                      placeholder="Nombre"
                      value={paymentForm.nombre}
                      onChange={(e) => handlePaymentInput("nombre", e.target.value)}
                    />
                    <input
                      className="payment-input"
                      placeholder="Apellido"
                      value={paymentForm.apellido}
                      onChange={(e) => handlePaymentInput("apellido", e.target.value)}
                    />
                    <input
                      className="payment-input"
                      placeholder="Correo electrónico"
                      type="email"
                      value={paymentForm.email}
                      onChange={(e) => handlePaymentInput("email", e.target.value)}
                    />
                    <input
                      className="payment-input"
                      placeholder="Teléfono"
                      value={paymentForm.telefono}
                      onChange={(e) => handlePaymentInput("telefono", e.target.value)}
                    />
                    <input
                      className="payment-input"
                      placeholder="Documento"
                      value={paymentForm.documento}
                      onChange={(e) => handlePaymentInput("documento", e.target.value)}
                    />
                  </div>
                </div>

                <div className="payment-section">
                  <h4>Método de pago</h4>
                  <div className="payment-methods">
                    <label className={`payment-option ${paymentMethod === "banca-movil" ? "active" : ""}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="banca-movil"
                        checked={paymentMethod === "banca-movil"}
                        onChange={() => setPaymentMethod("banca-movil")}
                      />
                      <span>Banca móvil</span>
                    </label>
                    <label className={`payment-option ${paymentMethod === "billetera" ? "active" : ""}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="billetera"
                        checked={paymentMethod === "billetera"}
                        onChange={() => setPaymentMethod("billetera")}
                      />
                      <span>Billeteras digitales</span>
                    </label>
                  </div>

                  {paymentMethod === "banca-movil" ? (
                    <div className="payment-grid">
                      <input
                        className="payment-input"
                        placeholder="Número de tarjeta"
                        value={paymentForm.tarjeta}
                        onChange={(e) => handlePaymentInput("tarjeta", e.target.value)}
                      />
                      <input
                        className="payment-input"
                        placeholder="MM/AA"
                        value={paymentForm.vencimiento}
                        onChange={(e) => handlePaymentInput("vencimiento", e.target.value)}
                      />
                      <input
                        className="payment-input"
                        placeholder="CVV"
                        value={paymentForm.cvv}
                        onChange={(e) => handlePaymentInput("cvv", e.target.value)}
                      />
                    </div>
                  ) : (
                    <div className="payment-grid">
                      <input
                        className="payment-input"
                        placeholder="Billetera (Yape, Plin, PayPal)"
                        value={paymentForm.wallet}
                        onChange={(e) => handlePaymentInput("wallet", e.target.value)}
                      />
                      <input
                        className="payment-input"
                        placeholder="Número o celular"
                        value={paymentForm.telefono}
                        onChange={(e) => handlePaymentInput("telefono", e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <button className="btn-confirmar" type="submit">
                  Simular pago
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
