// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <p>Cargando...</p>;
  if (!user) return <Navigate to="/" />; // redirige al login si no hay user
  if (roles && !roles.includes(user.tipo)) return <Navigate to="/" />; // restringe por rol

  return children;
};

export default ProtectedRoute;
