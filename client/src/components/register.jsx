import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  TextField,
  Button,
  MenuItem,
  Snackbar,
  Alert,
  Box,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    tipo: "empleado",
  });

  const [users, setUsers] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);

  // Para editar usuario
  const [openDialog, setOpenDialog] = useState(false);
  const [editUserData, setEditUserData] = useState({
    id: null,
    name: "",
    email: "",
    password: "",
    tipo: "empleado",
  });

  // Para eliminar usuario
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const token = localStorage.getItem("accessToken");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3001/user", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data);
    } catch (error) {
      console.error("Error al obtener usuarios:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await axios.post("http://localhost:3001/user/create", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccessMessage("✅ Usuario creado exitosamente.");
      setOpenSnackbar(true);
      setFormData({ name: "", email: "", password: "", tipo: "empleado" });
      fetchUsers();
    } catch (error) {
      const msg = error.response?.data?.message;
      const message = Array.isArray(msg) ? msg.join("\n") : msg || "Error al crear el usuario.";
      setErrorMessage(message);
      setOpenSnackbar(true);
    }
  };

  const handleEdit = (user) => {
    setEditUserData({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "", // contraseña opcional
      tipo: user.tipo || "empleado",
    });
    setOpenDialog(true);
  };

  const handleEditChange = (e) => {
    setEditUserData({ ...editUserData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      const { id, ...updateData } = editUserData;

      // Filtramos campos vacíos (no enviamos password vacío)
      const filteredData = Object.fromEntries(
        Object.entries(updateData).filter(([_, v]) => v !== "")
      );

      await axios.patch(`http://localhost:3001/user/${id}`, filteredData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccessMessage("✅ Usuario actualizado exitosamente.");
      setOpenSnackbar(true);
      setOpenDialog(false);
      fetchUsers();
    } catch (error) {
      const msg = error.response?.data?.message;
      const message = Array.isArray(msg) ? msg.join("\n") : msg || "Error al actualizar el usuario.";
      setErrorMessage(message);
      setOpenSnackbar(true);
    }
  };

  // 🔴 ABRIR diálogo de confirmación de eliminación
  const handleOpenDelete = (user) => {
    setSelectedUser(user);
    setOpenDeleteDialog(true);
  };

  // 🟢 CONFIRMAR eliminación
  const handleConfirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:3001/user/${selectedUser.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMessage("🗑️ Usuario eliminado correctamente.");
      setOpenSnackbar(true);
      setOpenDeleteDialog(false);
      fetchUsers();
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      setErrorMessage("Error al eliminar el usuario.");
      setOpenSnackbar(true);
    }
  };

  return (
    <Box sx={{ width: "80%", margin: "auto", mt: 4 }}>
      {/* Formulario de creación */}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", gap: 2, mb: 4 }}>
        <TextField label="Nombre" name="name" value={formData.name} onChange={handleChange} required />
        <TextField label="Email" name="email" value={formData.email} onChange={handleChange} required />
        <TextField label="Contraseña" name="password" type="password" value={formData.password} onChange={handleChange} required />
        <TextField select label="Tipo" name="tipo" value={formData.tipo} onChange={handleChange}>
          <MenuItem value="empleado">Empleado</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
        </TextField>
        <Button type="submit" variant="contained">Crear</Button>
      </Box>

      {/* Tabla de usuarios */}
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Nombre</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.id}</TableCell>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.tipo}</TableCell>
              <TableCell>
                <Tooltip title="Editar usuario">
                  <IconButton color="warning" onClick={() => handleEdit(user)}>
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar usuario">
                  <IconButton color="error" onClick={() => handleOpenDelete(user)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Dialog de edición */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Editar Usuario</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="Nombre" name="name" value={editUserData.name} onChange={handleEditChange} />
          <TextField label="Email" name="email" value={editUserData.email} onChange={handleEditChange} />
          <TextField label="Contraseña" name="password" type="password" value={editUserData.password} onChange={handleEditChange} placeholder="Dejar vacío si no cambia" />
          <TextField select label="Tipo" name="tipo" value={editUserData.tipo} onChange={handleEditChange}>
            <MenuItem value="empleado">Empleado</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleUpdate}>Guardar</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de confirmación de eliminación */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Eliminar Usuario</DialogTitle>
        <DialogContent>
          ¿Estás seguro que deseas eliminar al usuario <strong>{selectedUser?.name}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={openSnackbar} autoHideDuration={5000} onClose={() => setOpenSnackbar(false)}>
        {errorMessage ? (
          <Alert onClose={() => setOpenSnackbar(false)} severity="error">{errorMessage}</Alert>
        ) : (
          <Alert onClose={() => setOpenSnackbar(false)} severity="success">{successMessage}</Alert>
        )}
      </Snackbar>
    </Box>
  );
};

export default Register;
