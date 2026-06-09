import {
  Box,
  Button,
  Grid,
  List,
  ListItem,
  TextField,
  Typography,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Provider = () => {

  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    phone: "",
  });

  // 🟣 Estados para diálogos
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [editedData, setEditedData] = useState({ name: "", contact: "", phone: "" });

  const token = localStorage.getItem("accessToken");

  // 🔹 Obtener proveedores
  const fetchProviders = async () => {
    try {
      const res = await axios.get("http://localhost:3001/provider", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProviders(res.data);
    } catch (err) {
      console.error("Error al obtener proveedores", err);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  // 🔹 Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // 🔹 Crear proveedor
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3001/provider", formData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Proveedor creado exitosamente ✅");
      setFormData({ name: "", contact: "", phone: "" });
      fetchProviders();
    } catch (err) {
      console.error("Error al crear proveedor", err);
    }
  };

  // 🟡 EDITAR proveedor
  const openPutDialog = (prov) => {
    setSelectedProvider(prov);
    setEditedData({
      name: prov.name,
      contact: prov.contact,
      phone: prov.phone,
    });
    setOpenEdit(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditedData({ ...editedData, [name]: value });
  };

  const handleUpdateProvider = async () => {
    try {
      await axios.patch(
        `http://localhost:3001/provider/${selectedProvider.id}`,
        editedData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setOpenEdit(false);
      fetchProviders();
    } catch (err) {
      console.error("Error al actualizar proveedor", err);
    }
  };

  // 🔴 ELIMINAR proveedor
  const openDeleteDialog = (prov) => {
    setSelectedProvider(prov);
    setOpenDelete(true);
  };

  const handleDeleteProvider = async () => {
    try {
      await axios.delete(`http://localhost:3001/provider/${selectedProvider.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOpenDelete(false);
      fetchProviders();
    } catch (err) {
      console.error("Error al eliminar proveedor", err);
    }
  };

  // 🟢 Asignar compra (botón con ícono “+”)
  

  const handleAddPurchase = (providerId) => {
    navigate(`/purchases/new?providerId=${providerId}`);
    console.log("Asignar compra al proveedor:", providerId);
    // Podés abrir aquí un diálogo o navegar a otra página


  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 3 }, backgroundColor: "#f5f5f5", minHeight: "100vh" }}>
      <Typography variant="h5" mb={2}>
        Registrar Proveedor
      </Typography>

      {/* 📝 Formulario */}
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          label="Nombre de la empresa"
          name="name"
          value={formData.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Nombre del contacto (persona)"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Teléfono"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <Button variant="contained" color="primary" type="submit" sx={{ mt: 2, width: { xs: '100%', sm: 'auto' } }}>
          Guardar Proveedor
        </Button>
      </Box>

      {/* 📋 Lista */}
      <Typography variant="h6" mt={4} mb={1}>
        Lista de Proveedores
      </Typography>

      <List>
        {providers.length > 0 ? (
          providers.map((prov) => (
            <ListItem
              key={prov.id}
              sx={{
                backgroundColor: "white",
                borderRadius: 2,
                mb: 1,
                boxShadow: 1,
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                gap: 1.5,
              }}
            >
              <Typography sx={{ overflowWrap: "anywhere" }}>
                {prov.name} — {prov.contact} — {prov.phone}
              </Typography>

              <Box sx={{ display: "flex", gap: 1, alignSelf: { xs: "flex-end", sm: "center" } }}>
                <Tooltip title="Asignar compra">
                  <IconButton color="success" onClick={() => handleAddPurchase(prov.id)}>
                    <AddCircleOutlineIcon />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Editar proveedor">
                  <IconButton color="warning" onClick={() => openPutDialog(prov)}>
                    <EditIcon />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Eliminar proveedor">
                  <IconButton color="error" onClick={() => openDeleteDialog(prov)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </ListItem>
          ))
        ) : (
          <Typography>No hay proveedores registrados.</Typography>
        )}
      </List>

      {/* 🟡 Diálogo de Edición */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)}>
        <DialogTitle>Editar Proveedor</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Nombre de la empresa"
            name="name"
            value={editedData.name}
            onChange={handleEditChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Contacto"
            name="contact"
            value={editedData.contact}
            onChange={handleEditChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Teléfono"
            name="phone"
            value={editedData.phone}
            onChange={handleEditChange}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancelar</Button>
          <Button onClick={handleUpdateProvider} variant="contained" color="primary">
            Guardar cambios
          </Button>
        </DialogActions>
      </Dialog>

      {/* 🔴 Diálogo de Confirmación de Eliminación */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas eliminar al proveedor{" "}
            <strong>{selectedProvider?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancelar</Button>
          <Button
            onClick={handleDeleteProvider}
            variant="contained"
            color="error"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Provider;
