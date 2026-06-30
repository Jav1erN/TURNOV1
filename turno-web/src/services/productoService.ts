export async function crearProductoConImagen(
  nombre: string,
  descripcion: string,   // 👈 ESTE FALTABA
  precio: number,
  file: File,
  categoria?: string
) {
  const formData = new FormData();
  formData.append("nombre", nombre);
  formData.append("descripcion", descripcion); // 👈 NUEVO
  formData.append("precio", precio.toString());
  formData.append("imagen", file);
  if (categoria) formData.append("categoria", categoria);

  const response = await fetch("http://localhost:5080/api/producto/crear-con-imagen", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText);
  }

  return await response.json();
}

export async function getProductos() {
  const res = await fetch("http://localhost:5080/api/producto");
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Error al obtener productos");
  }
  return res.json();
}