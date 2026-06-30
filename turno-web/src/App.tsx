import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/client/Home";
import Menu from "./pages/client/Menu";
import Cocina from "./pages/admin/Cocina";
import CrearProducto from "./pages/admin/CrearProducto";
import RegisterRestaurante from "./pages/admin/RegisterRestaurante";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/admin" element={<Navigate to="/admin/cocina" replace />} />
        <Route path="/admin/register" element={<RegisterRestaurante />} />
        <Route
          path="/admin/cocina"
          element={
            <ProtectedRoute requiredRole="admin" requireRestaurantRegistered>
              <Cocina />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/crear-producto"
          element={
            <ProtectedRoute requiredRole="admin" requireRestaurantRegistered>
              <CrearProducto />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;