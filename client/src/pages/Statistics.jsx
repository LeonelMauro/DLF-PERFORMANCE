import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { Box, Paper, Typography, Button, TextField, Stack, MenuItem, Select, FormControl, InputLabel } from '@mui/material';

const Statistics = () => {
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-12-31');
  const [salesByDay, setSalesByDay] = useState([]);
  const [salesByCategory, setSalesByCategory] = useState([]);
  const [salesByProduct, setSalesByProduct] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [salesByUser, setSalesByUser] = useState([]);

  const token = localStorage.getItem('token'); // tu token JWT

  const fetchData = useCallback(() => {
    // Ventas por día
    axios.get(`http://localhost:3001/stats/sales-by-day?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const formatted = res.data.map(item => ({
          ...item,
          date: new Date(item.date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }),
          total: parseFloat(item.total)
        }));
        setSalesByDay(formatted);
      })
      .catch(err => console.log(err));

    // Ventas por categoría
    axios.get(`http://localhost:3001/stats/sales-by-category?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const formatted = res.data.map(item => ({
          ...item,
          total: parseFloat(item.total)
        }));
        setSalesByCategory(formatted);
      })
      .catch(err => console.log(err));

    // Ventas por producto
    axios.get(`http://localhost:3001/stats/sales-by-product?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const formatted = res.data.map(item => ({
          ...item,
          total: parseFloat(item.total),
          quantity: parseInt(item.quantity)
        }));
        setSalesByProduct(formatted);
      })
      .catch(err => console.log(err));
  }, [startDate, endDate, token]);

  // Traer usuarios para el select
  useEffect(() => {
    axios.get('http://localhost:3001/user', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setUsers(res.data))
    .catch(err => console.log(err));
  }, [token]);

  // Fetch de ventas por usuario
  const fetchSalesByUser = useCallback(() => {
    if (!selectedUser) return setSalesByUser([]);
    axios.get(`http://localhost:3001/stats/sales-by-user/${selectedUser}?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
  const formatted = res.data.map(item => {
    const parsedDate = new Date(item.date.replace(' ', 'T')); // <- aquí lo defines

    return {
      ...item,
      dateRaw: parsedDate.toISOString().split('T')[0], // para el gráfico
      date: parsedDate.toLocaleString('es-ES', {       // para la tabla
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      quantity: parseInt(item.quantity),
      total: parseFloat(item.total)
    };
  });
  setSalesByUser(formatted);
})

      .catch(err => console.log(err));
  }, [selectedUser, startDate, endDate, token]);

  // Actualizamos el fetch cuando cambian fechas o usuario
  useEffect(() => {
    fetchData();
    fetchSalesByUser();
  }, [fetchData, fetchSalesByUser]);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 4 }, minWidth: 0 }}>
      {/* Ventas por usuario */}
          {selectedUser && (
        <>
          <Typography variant="h6" mb={2} mt={4}>
            Ventas del Usuario Seleccionado
          </Typography>

          {salesByUser.length === 0 ? (
            <Typography>No hay datos</Typography>
          ) : (
            <>
              {/* Gráfico de Totales */}
              <Box sx={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
              <Box sx={{ minWidth: 520, height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={Object.values(
                    salesByUser.reduce((acc, item) => {
                      const date = item.dateRaw;
                      if (!acc[date]) acc[date] = { date, total: 0 };
                      acc[date].total += Number(item.total)|| 0;;
                      return acc;
                    }, {})
                  )}
                  margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="total" name="Total ($)" fill="#FF5733" />
                </BarChart>
              </ResponsiveContainer>
              </Box>
              </Box>

              {/* Tabla de productos vendidos */}
              <Typography variant="h6" mt={4} mb={2}>
                Detalle de Productos Vendidos
              </Typography>
              <Box sx={{ width: '100%', overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: 620, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f5f5f5' }}>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>Fecha</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>Producto</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>Cantidad</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>Total ($)</th>
                  </tr>
                </thead>
                <tbody>
                  {salesByUser.map((item, index) => (
                    <tr key={index}>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.date}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.product}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        {item.quantity}
                      </td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        ${Number(item.total).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </Box>
            </>
          )}
        </>
      )}

      {/* Filtros */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>Filtros de Fecha y Usuario</Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <TextField
            label="Desde"
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Hasta"
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <FormControl sx={{ minWidth: { xs: '100%', md: 200 } }}>
            <InputLabel>Usuario</InputLabel>
            <Select
              value={selectedUser}
              label="Usuario"
              onChange={e => setSelectedUser(e.target.value)}
            >
              <MenuItem value="">Todos</MenuItem>
              {users.map(user => (
                <MenuItem key={user.id} value={user.id}>{user.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button variant="contained" color="primary" onClick={() => { fetchData(); fetchSalesByUser(); }}>Aplicar</Button>
        </Stack>
      </Paper>

      {/* Ventas por día */}
      <Typography variant="h6" mb={2}>Ventas por Día</Typography>
      {salesByDay.length === 0 ? <Typography>No hay datos</Typography> :
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Box sx={{ minWidth: 520, height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={salesByDay} margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={value => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="total" name="Total ($)" fill="#0088FE" />
          </BarChart>
        </ResponsiveContainer>
        </Box>
        </Box>
      }

      {/* Ventas por categoría */}
      <Typography variant="h6" mb={2} mt={4}>Ventas por Categoría</Typography>
      {salesByCategory.length === 0 ? <Typography>No hay datos</Typography> :
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Box sx={{ minWidth: 520, height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={salesByCategory} margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip formatter={value => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="total" name="Total ($)" fill="#00C49F" />
          </BarChart>
        </ResponsiveContainer>
        </Box>
        </Box>
      }

      {/* Ventas por producto */}
      <Typography variant="h6" mb={2} mt={4}>Ventas por Producto</Typography>
      {salesByProduct.length === 0 ? <Typography>No hay datos</Typography> :
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Box sx={{ minWidth: 520, height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={salesByProduct} margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="product" />
            <YAxis />
            <Tooltip formatter={(value, name) => {
              if (name.includes('Total')) return [`$${value.toLocaleString()}`, name];
              return [value, name];
            }}/>
            <Legend />
            <Bar dataKey="total" name="Total Vendido ($)" fill="#FFBB28" />
            <Bar dataKey="quantity" name="Cantidad Vendida" fill="#FF8042" />
          </BarChart>
        </ResponsiveContainer>
        </Box>
        </Box>
      }

      

    </Box>
  );
};

export default Statistics;
