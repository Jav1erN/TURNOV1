import { BrowserRouter, Routes, Route } from "react-router-dom";
import Cocina from "./pages/Cocina";
import CrearProducto from "./pages/CrearProducto";

function Home() {
  return <h1>HOME FUNCIONANDO</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cocina" element={<Cocina />} />
        <Route path="/crear-producto" element={<CrearProducto />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;