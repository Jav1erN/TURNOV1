const API_URL = "http://localhost:5080/api/pedido";

export async function getPedidos() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Error al obtener pedidos");
  return res.json();
}

export async function cambiarEstado(id: number, estado: string) {
  const res = await fetch(`${API_URL}/${id}/estado`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(estado)
  });
  if (!res.ok) throw new Error("Error al cambiar estado");
}