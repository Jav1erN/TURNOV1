import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { crearProductoConImagen } from "../../services/productoService";
import "../../styles/CrearProducto.css";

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

export default function CrearProducto() {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);
  const [categoria, setCategoria] = useState<string>("platos");
  const navigate = useNavigate();

  const guardarPlatoEnCocina = (producto: PlatoEnCocina) => {
    try {
      const actuales = JSON.parse(localStorage.getItem("kitchenPlates") || "[]") as PlatoEnCocina[];
      const actualizados = [producto, ...actuales].slice(0, 30);
      localStorage.setItem("kitchenPlates", JSON.stringify(actualizados));
      localStorage.setItem("productos_updated_at", Date.now().toString());
    } catch (error) {
      console.error("No se pudo guardar el plato en cocina", error);
    }
  };

  const handleSubmit = async () => {
    try {
      if (!file) {
        alert("Debes subir una imagen");
        return;
      }

      if (!nombre.trim()) {
        alert("Debes ingresar un nombre");
        return;
      }

      if (!descripcion.trim()) {
        alert("Debes ingresar una descripción");
        return;
      }

      const productoCreado = await crearProductoConImagen(nombre, descripcion, precio, file, categoria);

      guardarPlatoEnCocina({
        id: productoCreado?.id?.toString() || `${Date.now()}`,
        nombre: productoCreado?.nombre || nombre.trim(),
        descripcion: productoCreado?.descripcion || descripcion.trim(),
        precio: productoCreado?.precio ?? precio,
        categoria: productoCreado?.categoria || categoria,
        imagenUrl: productoCreado?.imagenUrl || productoCreado?.imagen || "",
        estado: "Pendiente",
      });

      alert("Producto creado correctamente");

      setNombre("");
      setDescripcion("");
      setPrecio(0);
      setFile(null);
      setCategoria("platos");

      navigate("/admin/cocina");
    } catch (error) {
      console.error(error);
      alert("Error al crear producto");
    }
  };

  return (
    <div className="crear-producto-page">
      <div className="crear-producto-card">
        <h2 className="crear-producto-title">Crear Producto</h2>
        <p className="crear-producto-subtitle">Añade un nuevo plato o bebida y aparece automáticamente en la vista de cocina.</p>

        <div className="crear-producto-form">
          <div className="crear-producto-group">
            <label className="crear-producto-label">Nombre</label>
            <input
              className="crear-producto-input"
              placeholder="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className="crear-producto-group">
            <label className="crear-producto-label">Categoría</label>
            <select className="crear-producto-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="platos">Platos</option>
              <option value="bebidas">Bebidas</option>
              <option value="extras">Extras</option>
            </select>
          </div>

          <div className="crear-producto-group">
            <label className="crear-producto-label">Descripción</label>
            <textarea
              className="crear-producto-textarea"
              placeholder="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          <div className="crear-producto-group">
            <label className="crear-producto-label">Precio</label>
            <input
              className="crear-producto-input"
              type="number"
              min="0"
              placeholder="Precio"
              value={precio}
              onChange={(e) => setPrecio(Number(e.target.value))}
            />
          </div>

          <div className="crear-producto-group">
            <label className="crear-producto-label">Imagen</label>
            <input className="crear-producto-file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </div>

          <div className="crear-producto-actions">
            <button className="crear-producto-btn" onClick={handleSubmit}>Crear producto</button>
            <button className="crear-producto-btn-secondary" onClick={() => navigate("/admin/cocina")}>Volver a cocina</button>
          </div>
        </div>
      </div>
    </div>
  );
}
