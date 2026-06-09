import React, { useEffect, useState } from 'react';
import {
  Box,
  TextField,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Stack,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const FormProducts = () => {
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    code: '',
    quantity: '',
    expirationDate: '',
  });

  // Obtener categorías desde el backend
  useEffect(() => {
    axios.get('http://localhost:3001/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error('Error al obtener categorías:', err));
  }, []);

  const handleChange = (e) => {
  const { name, value } = e.target;

  let cleanValue = value;

  // Si es el campo 'code', eliminamos saltos de línea y espacios al inicio/final
  if (name === 'code') {
    cleanValue = value.replace(/\r?\n|\r/g, '').trim();
  }

  setFormData(prev => ({ ...prev, [name]: cleanValue }));
};

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const filePreviews = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setSelectedFiles(prev => [...prev, ...filePreviews]);
  };

  const handleRemoveFile = (index) => {
    URL.revokeObjectURL(selectedFiles[index].preview);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    // Eliminamos puntos y convertimos a float con 2 decimales
    const numericPrice = parseFloat(formData.price.replace(/\./g, '')).toFixed(2);
    dataToSend.append('price', numericPrice);
    dataToSend.append('code', formData.code.replace(/\r?\n|\r/g, '').trim());
    dataToSend.append('quantity', parseInt(formData.quantity));
    if (categoryId) {
      dataToSend.append('categoryId', categoryId);
    }
    if (formData.expirationDate) {
  dataToSend.append('expirationDate', formData.expirationDate);
};
    selectedFiles.forEach(file => {
      dataToSend.append('photos', file.file);
    })

    const token = localStorage.getItem("accessToken"); // 👈 recuperamos el token guardado al logear

    try {
      await axios.post('http://localhost:3001/product', dataToSend, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`, // 👈 adentro de headers
      },
    });


      alert('Producto creado exitosamente');
      setFormData({ name: '', price: '', code: '', quantity: '' });
      setCategoryId('');
      setSelectedFiles([]);
    } catch (err) {
      console.error('Error al crear el producto:', err.response?.data || err.message);
      alert('Error al crear el producto');
    }
  };
  const handlePriceChange = (e) => {
  let value = e.target.value;

  // Quitamos todo lo que no sea número
  value = value.replace(/\D/g, '');

  if (!value) {
    setFormData(prev => ({ ...prev, price: '' }));
    return;
  }

  // Formateamos con separadores de miles
  const formattedValue = new Intl.NumberFormat('es-AR').format(value);

  setFormData(prev => ({ ...prev, price: formattedValue }));
};



  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Título */}
      <Box
        sx={{
          p: 3,
          backgroundColor: '#ffffff',
          textAlign: 'center',
          borderRadius: '8px',
          boxShadow: 1,
          mb: 4,
        }}
      >
        <Typography variant="h4" sx={{fontWeight: 'bold'}}>Producto</Typography>
      </Box>

      {/* Formulario */}
      <Box
        sx={{
          p: 3,
          backgroundColor: '#ffffff',
          textAlign: 'center',
          borderRadius: '4px',
          boxShadow: 1,
          mb: 8,
        }}
      >
        <form onSubmit={handleSubmit}>
          {/* Nombre */}
          <TextField
            label="Nombre del Producto"
            variant="outlined"
            fullWidth
            margin="normal"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />

          {/* Precio */}
          <TextField
            label="Precio"
            name="price"
            value={formData.price}
            onChange={handlePriceChange}
            fullWidth
            margin="normal"
            type="text" // type="number" no permite separadores de miles
          />


          {/* Código */}
          <TextField
            label="Código"
            name="code"
            value={formData.code}
            onChange={handleChange}
            fullWidth
            margin="normal"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault(); // evita submit automático
              }
            }}
          />


          {/* Cantidad */}
          <TextField
            label="Cantidad"
            variant="outlined"
            fullWidth
            margin="normal"
            type="number"
            name="quantity"
            inputProps={{ min: 1 }}
            value={formData.quantity}
            onChange={handleChange}
          />
          {/* Fecha de vencimiento */}
          <TextField
            label="Fecha de Vencimiento"
            type="date"
            name="expirationDate"
            value={formData.expirationDate}
            onChange={handleChange}
            fullWidth
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />


          {/* Categoría */}
          <FormControl fullWidth margin="normal">
            <InputLabel id="category-select-label">Categoría</InputLabel>
            <Select
              labelId="category-select-label"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              label="Categoría"
            >
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.categoryName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Adjuntar Imágenes */}
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2, mb: 2 }}>
            <Tooltip title="Adjuntar imágenes">
              <IconButton component="label">
                <AttachFileIcon />
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </IconButton>
            </Tooltip>
            <Typography variant="body2">
              {selectedFiles.length > 0
                ? `${selectedFiles.length} imágenes seleccionadas`
                : 'No hay imágenes seleccionadas'}
            </Typography>
          </Stack>

          {/* Vista previa */}
          <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {selectedFiles.map((file, index) => (
              <Box
                key={index}
                sx={{
                  position: 'relative',
                  width: 100,
                  height: 100,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: 1,
                }}
              >
                <Avatar
                  src={file.preview}
                  alt={`Imagen ${index + 1}`}
                  sx={{ width: '100%', height: '100%' }}
                  variant="rounded"
                />
                <IconButton
                  size="small"
                  onClick={() => handleRemoveFile(index)}
                  sx={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>

          {/* Botón Enviar */}
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 3 }}>
            Crear Producto
          </Button>
        </form>
      </Box>
    </Box>
  );
};

export default FormProducts;
