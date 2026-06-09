import React from "react";
import { useAuth } from "../context/AuthContext";
import { Box, Typography, Paper, Divider } from "@mui/material";

export default function Profile() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <Typography variant="h6">Cargando perfil...</Typography>
      </Box>
    );
  }

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      bgcolor="#f5f5f5"
      p={2}
    >
      <Paper elevation={3} sx={{ p: 4, width: 400, textAlign: "center" }}>
        <Typography variant="h4" gutterBottom>
          Bienvenido, {user.name}
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="body1" sx={{ mb: 1 }}>
          <strong>Email:</strong> {user.email}
        </Typography>
        <Typography variant="body1">
          <strong>Rol:</strong> {user.tipo}
        </Typography>
      </Paper>
    </Box>
  );
}
