import React from 'react';
import { useCart } from '../components/CartContext';
import { Box, Button, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Factura = () => {
  const { cart, clearCart } = useCart(false);
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleConfirmarPedido = async () => {
    const token = localStorage.getItem("accessToken");

    const ventaData = {
      productos: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      total,
    };

    const facturaData = {
      productos: cart.map(({ id, name, price, quantity,code }) => ({
        id,
        nombre: name,
        precio: price,
        cantidad: quantity,
        Total: price * quantity,
        code,
      })),
      total,
    };

    const ventaResponse = await fetch('http://localhost:3001/sale/createSale', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // 🔹 aquí va el token
    },
    body: JSON.stringify(ventaData),
  });

    if (!ventaResponse.ok) {
      const errorText = await ventaResponse.text();
      throw new Error(`Error al registrar la venta: ${errorText}`);
    }

    try {
     const response = await fetch('http://localhost:3001/factura', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // 🔹 token JWT
      },
      body: JSON.stringify(facturaData),
    });

      if (response.ok) {
        // Obtener el archivo como un blob
        const blob = await response.blob()
        // Crear un enlace temporal para descargar el archivo
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'DLF-factura.pdf';  // Nombre del archivo PDF
        link.click();  // Forzar la descarga del archivo PDF
        clearCart();
        navigate('/home'); // Redirige a la página de inicio
      } else {
        alert('Error al generar la factura');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 4 } }}>
      <Typography variant="h4" gutterBottom>Factura</Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell>Código</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Cantidad</TableCell>
              <TableCell>Precio</TableCell>
              <TableCell>Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cart.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.code}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>${item.price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</TableCell>
                <TableCell>${(item.price * item.quantity).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="h6" sx={{ mt: 2 }}>Total: ${total}</Typography>
      <Button variant="contained" color="success" sx={{ mt: 2, width: { xs: '100%', sm: 'auto' } }} onClick={handleConfirmarPedido}>
        Confirmar Pedido
      </Button>
    </Box>
  );
};

export default Factura;
