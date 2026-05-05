import { useState } from "react";
import { crearProductoConImagen } from "../services/productoService";

export default function CrearProducto() {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState(""); // 👈 NUEVO
  const [precio, setPrecio] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    try {
      if (!file) {
        alert("Debes subir una imagen");
        return;
      }

      if (!descripcion.trim()) {
        alert("Debes ingresar una descripción");
        return;
      }

      await crearProductoConImagen(nombre, descripcion, precio, file);

      alert("Producto creado correctamente");

      // limpiar form (opcional)
      setNombre("");
      setDescripcion("");
      setPrecio(0);
      setFile(null);

    } catch (error) {
      console.error(error);
      alert("Error al crear producto");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Crear Producto</h2>

      <input
        placeholder="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />

      <input
        placeholder="Descripción"
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />

      <input
        type="number"
        placeholder="Precio"
        value={precio}
        onChange={(e) => setPrecio(Number(e.target.value))}
      />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={handleSubmit}>
        Crear
      </button>
    </div>
  );
}