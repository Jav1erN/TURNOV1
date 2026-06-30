import { Navigate } from "react-router-dom";
import React from "react";

interface Props {
  children: React.ReactElement;
  requiredRole?: "admin" | "client";
  requireRestaurantRegistered?: boolean;
}

export default function ProtectedRoute({ children, requiredRole, requireRestaurantRegistered }: Props) {
  const role = localStorage.getItem("role");
  const registered = localStorage.getItem("restaurantRegistered") === "true";

  if (requiredRole && role !== requiredRole) {
    // If user is not admin, redirect to admin register (for admin routes)
    if (requiredRole === "admin") return <Navigate to="/admin/register" replace />;
    return <Navigate to="/" replace />;
  }

  if (requireRestaurantRegistered && !registered) {
    return <Navigate to="/admin/register" replace />;
  }

  return children;
}
