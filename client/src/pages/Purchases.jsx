import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  TextField,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  useMediaQuery,
} from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [filteredPurchases, setFilteredPurchases] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [providers, setProviders] = useState([]);
  const [products, setProducts] = useState([]);
  const token = localStorage.getItem("accessToken");

  // 🔹 Cargar compras
  const fetchPurchases = async () => {
    try {
      const res = await axios.get("http://localhost:3001/purchase", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPurchases(res.data);
      setFilteredPurchases(res.data);
    } catch (err) {
      console.error("Error al obtener las compras:", err);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, [token]);

  // 🔹 Filtrar por fecha
  const handleFilterByDate = () => {
    if (!selectedDate) {
      setFilteredPurchases(purchases);
      return;
    }

    const filtered = purchases.filter((purchase) => {
      const purchaseDate = new Date(purchase.date).toISOString().split("T")[0];
      return purchaseDate === selectedDate;
    });

    setFilteredPurchases(filtered);
  };

  // 📄 Descargar PDF
  const handleDownloadPDF = (purchase) => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Detalle de Compra", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString("es-AR")}`, 14, 22);

    doc.setFontSize(12);
    doc.text(`Proveedor: ${purchase.provider?.name || "Desconocido"}`, 14, 32);
    doc.text(
      `Fecha: ${new Date(purchase.date).toLocaleDateString("es-AR")}`,
      14,
      40
    );
    doc.text(`Usuario: ${purchase.user?.name || "No especificado"}`, 14, 48);

    const tableData = purchase.details.map((detail) => [
      detail.product?.name || "Producto eliminado",
      detail.quantity,
      `$${Number(detail.price).toFixed(2)}`,
      `$${(detail.quantity * detail.price).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: 60,
      head: [["Producto", "Cantidad", "Precio Unitario", "Subtotal"]],
      body: tableData,
      styles: { fontSize: 9 },
      theme: "grid",
    });

    const total = purchase.details.reduce(
      (sum, d) => sum + d.quantity * d.price,
      0
    );

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(`Total: $${total.toFixed(2)}`, 14, finalY);

    doc.save(`Compra_${purchase.id}.pdf`);
  };

  // 🔹 Cargar proveedores y productos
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
      } catch (err) {
        console.error("Error al cargar datos:", err);
      }
    };
    fetchData();
  }, [token]);

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", mt: { xs: 2, md: 4 }, px: { xs: 0.5, sm: 1 } }}>
      <Typography variant="h5" gutterBottom>
        Historial de compras
      </Typography>

      {/* 🔎 Filtro por fecha */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: "stretch", gap: 2, mb: 3 }}>
        <TextField
          label="Filtrar por fecha"
          type="date"
          size="small"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <Button variant="contained" color="primary" onClick={handleFilterByDate}>
          Buscar
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          onClick={() => {
            setSelectedDate("");
            setFilteredPurchases(purchases);
          }}
        >
          Limpiar
        </Button>
      </Box>

      {filteredPurchases.length === 0 ? (
        <Typography>No hay compras registradas para esa fecha.</Typography>
      ) : (
        filteredPurchases.map((purchase) => (
          <Paper key={purchase.id} sx={{ p: { xs: 1.5, sm: 2 }, mb: 3, position: "relative" }}>
            <Box
              sx={{
                position: { xs: "static", sm: "absolute" },
                top: { sm: 8 },
                right: { sm: 8 },
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
                mb: { xs: 1, sm: 0 },
              }}
            >
              <Tooltip title="Editar compra">
                <IconButton
                  color="primary"
                  onClick={() => {
                    setSelectedPurchase(purchase);
                    setOpenEditDialog(true);
                  }}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Descargar PDF">
                <IconButton
                  color="error"
                  onClick={() => handleDownloadPDF(purchase)}
                >
                  <PictureAsPdfIcon />
                </IconButton>
              </Tooltip>
            </Box>

            <Typography variant="h6" sx={{ overflowWrap: "anywhere" }}>
              Proveedor: {purchase.provider?.name || "Desconocido"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Fecha: {new Date(purchase.date).toLocaleDateString("es-AR")}
            </Typography>
            <Typography variant="body2">
              Usuario: {purchase.user?.name || "No especificado"}
            </Typography>

            <Divider sx={{ my: 1 }} />

            <List>
              {purchase.details?.map((detail, i) => {
                const price = Number(detail.price || 0);
                const quantity = Number(detail.quantity || 0);
                return (
                  <ListItem key={i}>
                    <ListItemText
                      primary={`${detail.product?.name || "Producto eliminado"} x${quantity}`}
                      secondary={`Precio unitario: $${price.toFixed(
                        2
                      )} — Subtotal: $${(quantity * price).toFixed(2)}`}
                    />
                  </ListItem>
                );
              })}
            </List>

            <Divider sx={{ my: 1 }} />
            <Typography
              variant="subtitle1"
              sx={{ textAlign: "right", fontWeight: "bold" }}
            >
              Total: $
              {purchase.details
                ?.reduce((sum, d) => sum + d.quantity * d.price, 0)
                .toFixed(2)}
            </Typography>
          </Paper>
        ))
      )}

      {selectedPurchase && (
        <EditPurchaseDialog
          open={openEditDialog}
          onClose={() => setOpenEditDialog(false)}
          purchase={selectedPurchase}
          onUpdated={fetchPurchases}
          providers={providers}
          products={products}
          token={token}
        />
      )}
    </Box>
  );
};

// 🧩 Diálogo de edición con agregar producto + fecha
const EditPurchaseDialog = ({
  open,
  onClose,
  purchase,
  onUpdated,
  providers,
  products,
  token,
}) => {
  const fullScreen = useMediaQuery("(max-width:599px)");
  const [selectedProvider, setSelectedProvider] = useState(purchase.provider?.id || "");
  const [details, setDetails] = useState(purchase.details || []);
  const [date, setDate] = useState(
    new Date(purchase.date).toISOString().split("T")[0]
  );

  useEffect(() => {
    if (purchase) {
      setSelectedProvider(purchase.provider?.id || "");
      setDetails(purchase.details || []);
      setDate(new Date(purchase.date).toISOString().split("T")[0]);
    }
  }, [purchase]);

  const handleDetailChange = (index, field, value) => {
    const updated = [...details];
    updated[index][field] = value;
    setDetails(updated);
  };

  const handleAddProduct = () => {
    setDetails([
      ...details,
      { id: null, product: {}, quantity: 1, price: 0 },
    ]);
  };

  const handleRemoveDetail = (index) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
  try {
    // 🔹 Actualizar proveedor y fecha
    await axios.patch(
      `http://localhost:3001/purchase/${purchase.id}`,
      { providerId: selectedProvider, date },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // 🔹 Actualizar o crear detalles
    for (const d of details) {
      if (d.id) {
        await axios.patch(
          `http://localhost:3001/purchase-detail/${d.id}`,
          {
            productId: Number(d.product?.id),
            quantity: Number(d.quantity),
            price: Number(d.price),
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else if (d.product?.id) {
        // 🔍 Mostrar lo que se enviará antes del POST
        console.log("🟦 Enviando detalle:", {
          purchaseId: Number(purchase.id),
          productId: Number(d.product.id),
          quantity: Number(d.quantity),
          price: Number(d.price),
        });

        await axios.post(
          "http://localhost:3001/purchase-detail",
          {
            purchaseId: Number(purchase.id),
            productId: Number(d.product.id),
            quantity: Number(d.quantity),
            price: Number(d.price),
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    }

    onUpdated();
    onClose();
  } catch (err) {
    console.error("❌ Error al guardar cambios:", err.response?.data || err.message);
  }
};


  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth fullScreen={fullScreen}>
      <DialogTitle>Editar Compra #{purchase?.id}</DialogTitle>
      <DialogContent>
        {/* 🧾 Fecha */}
        <TextField
          label="Fecha de compra"
          type="date"
          fullWidth
          sx={{ mt: 1 }}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />

        {/* 🧍 Proveedor */}
        <Box sx={{ my: 2 }}>
          <Typography variant="subtitle2">Proveedor:</Typography>
          <Select
            fullWidth
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
          >
            {providers.map((prov) => (
              <MenuItem key={prov.id} value={prov.id}>
                {prov.name}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* 🛒 Productos */}
        <Typography variant="subtitle2" sx={{ mt: 2 }}>
          Detalles de productos:
        </Typography>
        {details.map((detail, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              gap: 2,
              mt: 1,
              borderBottom: "1px solid #ddd",
              pb: 1,
            }}
          >
            <Select
              value={detail.product?.id || ""}
              onChange={(e) =>
                handleDetailChange(index, "product", {
                  id: e.target.value,
                  name:
                    products.find((p) => p.id === e.target.value)?.name || "",
                })
              }
              fullWidth
            >
              {products.map((prod) => (
                <MenuItem key={prod.id} value={prod.id}>
                  {prod.name}
                </MenuItem>
              ))}
            </Select>
            <TextField
              label="Cantidad"
              type="number"
              value={detail.quantity}
              onChange={(e) => handleDetailChange(index, "quantity", e.target.value)}
              sx={{ width: { xs: "100%", sm: "20%" } }}
            />
            <TextField
              label="Precio"
              type="number"
              value={detail.price}
              onChange={(e) => handleDetailChange(index, "price", e.target.value)}
              sx={{ width: { xs: "100%", sm: "25%" } }}
            />
            <IconButton color="error" onClick={() => handleRemoveDetail(index)}>
              <DeleteIcon />
            </IconButton>
          </Box>
        ))}

        <Button
          startIcon={<AddIcon />}
          sx={{ mt: 2 }}
          onClick={handleAddProduct}
        >
          Agregar producto
        </Button>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Guardar Cambios
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Purchases;
