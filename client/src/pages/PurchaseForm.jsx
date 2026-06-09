import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  MenuItem,
  IconButton,
  Paper,
} from "@mui/material";
import { AddCircle, Delete } from "@mui/icons-material";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import FormProducts from "./Products"; // importa tu formulario existente
import { useAuth } from "../context/AuthContext";


const PurchaseForm = () => {
  const [searchParams] = useSearchParams();
  const providerIdFromUrl = searchParams.get("providerId");
  const navigate = useNavigate();

  const [providers, setProviders] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [details, setDetails] = useState([{ productId: "", quantity: 1, price: 0 }]);
  const [loading, setLoading] = useState(false);
  const [openProductModal, setOpenProductModal] = useState(false);


  // Obtener token del localStorage
  const token = localStorage.getItem("accessToken");
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [provRes, prodRes] = await Promise.all([
          axios.get("http://localhost:3001/provider", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:3001/product", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setProviders(provRes.data);
        setProducts(prodRes.data);

        // Selecciona el proveedor por URL si existe
        if (providerIdFromUrl) {
          const exists = provRes.data.find(p => p.id === Number(providerIdFromUrl));
          if (exists) setSelectedProvider(providerIdFromUrl);
        }
      } catch (err) {
        console.error("Error al cargar proveedores o productos:", err);
      }
    };

    fetchData();
  }, [providerIdFromUrl, token]);

  const handleAddDetail = () => {
    setDetails([...details, { productId: "", quantity: 1, price: 0 }]);
  };

  const handleRemoveDetail = (index) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  const handleDetailChange = (index, field, value) => {
    const updated = [...details];
    updated[index][field] = value;
    setDetails(updated);
  };

  const total = details.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0),
    0
  );

  const handleSubmit = async () => {
    if (!selectedProvider) {
      alert("Selecciona un proveedor");
      return;
    }
    if (!user) {
    alert("Usuario no autenticado");
    return;
  }

    try {
      setLoading(true);

      // Convertimos todos los valores a número
      const payload = {
        providerId: Number(selectedProvider),
        userId: user.id, // reemplazar por usuario logueado
        details: details.map(d => ({
          productId: Number(d.productId),
          quantity: Number(d.quantity),
          price: Number(d.price),
        })),
      };

      await axios.post("http://localhost:3001/purchase", payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Compra registrada exitosamente");
      navigate("/purchases");
    } catch (error) {
      console.error(error);
      alert("Error al registrar la compra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Registrar nueva compra
      </Typography>

      {providers.length > 0 && (
        <TextField
          select
          fullWidth
          label="Proveedor"
          value={selectedProvider}
          onChange={(e) => setSelectedProvider(e.target.value)}
          sx={{ mb: 3 }}
        >
          {providers.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.name}
            </MenuItem>
          ))}
        </TextField>
      )}

      {details.map((detail, index) => (
        <Paper key={index} sx={{ p: 2, mb: 2, display: "flex", gap: 2 }}>
          <Box sx={{ display: "flex", gap: 1, flex: 2 }}>
            <TextField
              select
              label="Producto"
              value={detail.productId}
              onChange={(e) => handleDetailChange(index, "productId", e.target.value)}
              sx={{ flex: 1 }}
            >
              {products.map((prod) => (
                <MenuItem key={prod.id} value={prod.id}>
                  {prod.name}
                </MenuItem>
              ))}
            </TextField>

            <Button
              variant="outlined"
              onClick={() => setOpenProductModal(true)}
              sx={{ whiteSpace: "nowrap" }}
            >
              + Nuevo
            </Button>
          </Box>


          <TextField
            type="number"
            label="Cantidad"
            value={detail.quantity}
            onChange={(e) => handleDetailChange(index, "quantity", e.target.value)}
            sx={{ flex: 1 }}
          />

          <TextField
            type="number"
            label="Precio unitario"
            value={detail.price}
            onChange={(e) => handleDetailChange(index, "price", e.target.value)}
            sx={{ flex: 1 }}
          />

          <IconButton color="error" onClick={() => handleRemoveDetail(index)}>
            <Delete />
          </IconButton>
        </Paper>
      ))}

      <Button startIcon={<AddCircle />} onClick={handleAddDetail} sx={{ mb: 3 }}>
        Agregar producto
      </Button>

      <Typography variant="h6" sx={{ mb: 2 }}>
        Total: ${total.toFixed(2)}
      </Typography>

      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? "Guardando..." : "Registrar compra"}
      </Button>

        <Dialog
          open={openProductModal}
          onClose={() => setOpenProductModal(false)}
          maxWidth="md"
          fullWidth
          >
          <DialogTitle>Registrar nuevo producto</DialogTitle>
          <DialogContent>
            <FormProducts />
          </DialogContent>
        </Dialog>
      </Box>

  );
};

export default PurchaseForm;
