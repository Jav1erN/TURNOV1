import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Producto } from "../types/producto";
import "../styles/Menu.css";

// Datos de ejemplo - Puedes reemplazar con una llamada a tu API
const PRODUCTOS_MOCK: Producto[] = [
  // Platos principales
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
    precio: 13.50,
    imagenUrl: "https://via.placeholder.com/200?text=Pasta",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  // Bebidas
  {
    id: 4,
    nombre: "Refresco Cola",
    descripcion: "Bebida refrescante 350ml",
    precio: 2.50,
    imagenUrl: "https://via.placeholder.com/200?text=Cola",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 5,
    nombre: "Agua Natural",
    descripcion: "Agua mineral 500ml",
    precio: 1.50,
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
  // Extras
  {
    id: 7,
    nombre: "Papas Fritas",
    descripcion: "Papas crujientes con sal",
    precio: 3.00,
    imagenUrl: "https://via.placeholder.com/200?text=Papas",
    disponible: true,
    fechaCreacion: new Date().toISOString(),
  },
  {
    id: 8,
    nombre: "Ensalada",
    descripcion: "Ensalada fresca con vinagreta",
    precio: 4.50,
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
  const [productos, setProductos] = useState<Producto[]>([]);
  const [pedido, setPedido] = useState<ItemPedido[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<"platos" | "bebidas" | "extras">("platos");

  useEffect(() => {
    // Aquí puedes reemplazar con una llamada a tu API
    // const fetchProductos = async () => {
    //   try {
    //     const res = await fetch('http://localhost:5080/api/productos');
    //     const data = await res.json();
    //     setProductos(data);
    //   } catch (error) {
    //     console.error('Error fetching productos:', error);
    //   }
    // };
    // fetchProductos();
    
    setProductos(PRODUCTOS_MOCK);
  }, []);

  const getProductosPorCategoria = (categoria: string) => {
    const categoriaIndex = productos.findIndex((p) => {
      const categoriaProducto = getCategoriaProducto(p);
      return categoriaProducto === categoria;
    });

    if (categoriaIndex === -1) {
      return [];
    }

    return productos.filter((p) => getCategoriaProducto(p) === categoria);
  };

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

  return (
    <div className="menu-container">
      <header className="menu-header">
        <button className="back-button" onClick={() => navigate("/")}>
          ← Volver
        </button>
        <h1>Menú TURNO</h1>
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
                <button
                  className="btn-confirmar"
                  onClick={() => setEstadoPedido("En preparación")}
                >
                  Confirmar Pedido
                </button>

                <button
                  className="btn-confirmar"
                  onClick={() => setEstadoPedido("En camino a cocina")}
                  style={{ marginTop: 8 }}
                >
                  Enviar a cocina
                </button>
              </div>
            </>
          ) : (
            <p className="pedido-vacio">Tu pedido está vacío</p>
          )}
        </aside>
      </div>
    </div>
  );
}
