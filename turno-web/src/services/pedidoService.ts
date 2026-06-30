const API_URL = "http://localhost:5080/api/pedido";
const LOCAL_ORDERS_KEY = "localOrders";

function leerPedidosLocales() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function guardarPedidosLocales(pedidos: unknown[]) {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(pedidos));
  } catch {
    // Ignorar errores de almacenamiento local
  }
}

export async function getPedidos() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener pedidos");
    return res.json();
  } catch {
    return leerPedidosLocales();
  }
}

export async function cambiarEstado(id: number, estado: string) {
  try {
    const res = await fetch(`${API_URL}/${id}/estado`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(estado),
    });

    if (!res.ok) throw new Error("Error al cambiar estado");
  } catch {
    const pedidos = leerPedidosLocales();
    const actualizados = pedidos.map((pedido: any) =>
      pedido.id === id ? { ...pedido, estado } : pedido
    );
    guardarPedidosLocales(actualizados);
  }
}

export async function createPedido(payload: { mesaId?: number; items: { productoId: number; cantidad: number }[]; total: number }) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Error creando pedido");
    }

    return res.json();
  } catch {
    const pedidos = leerPedidosLocales();
    const nuevoPedido = {
      id: Date.now(),
      mesaId: payload.mesaId ?? 1,
      estado: "Pendiente",
      total: payload.total,
      items: payload.items,
      fecha: new Date().toISOString(),
      modo: "simulado",
    };

    guardarPedidosLocales([...pedidos, nuevoPedido]);
    return nuevoPedido;
  }
}