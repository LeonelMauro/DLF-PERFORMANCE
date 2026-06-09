import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Typography, CircularProgress, Grid, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { Link } from 'react-router-dom';
import axios from 'axios';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);

  // Estados para eliminar
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Estados para editar
  const [putDialogOpen, setPutDialogOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [editedCategoryName, setEditedCategoryName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = () => {
    setLoading(true);
    axios.get('http://localhost:3001/categories')
      .then((response) => {
        setCategories(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error al obtener las categorías:', error);
        setLoading(false);
      });
  };

  const handleAddCategory = () => {
    if (!categoryName.trim()) {
      alert('El nombre de la categoría no puede estar vacío.');
      return;
    }

    axios.post('http://localhost:3001/categories', { categoryName })
      .then(() => {
        setCategoryName('');
        fetchCategories();
      })
      .catch((error) => {
        console.error('Error al agregar la categoría:', error);
      });
  };

  // Abrir diálogo de edición
  const openPutDialog = (category) => {
    setCategoryToEdit(category);
    setEditedCategoryName(category.categoryName);
    setPutDialogOpen(true);
  };

  const closePutDialog = () => {
    setPutDialogOpen(false);
    setCategoryToEdit(null);
    setEditedCategoryName('');
  };

  // Guardar cambios (PUT)
 const handleUpdateCategory = () => {
  if (!editedCategoryName.trim()) {
    alert('El nombre de la categoría no puede estar vacío.');
    return;
  }

  const token = localStorage.getItem("accessToken");

  axios.patch(`http://localhost:3001/categories/${categoryToEdit.id}`, 
    { categoryName: editedCategoryName },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  )
  .then(() => {
    closePutDialog();
    fetchCategories();
  })
  .catch((error) => {
    console.error('Error al actualizar la categoría:', error);
  });
};


  // Eliminar categoría
  const openDeleteDialog = (categoryId) => {
    setCategoryToDelete(categoryId);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  const handleDeleteCategory = () => {
    if (!categoryToDelete) return;

    axios.delete(`http://localhost:3001/categories/${categoryToDelete}`)
      .then(() => {
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
        fetchCategories();
      })
      .catch((error) => {
        console.error('Error al eliminar la categoría:', error);
      });
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 3 }, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Sección para agregar categorías */}
      <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: 1, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
          Agregar Nueva Categoría
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'stretch', gap: 2 }}>
          <TextField
            label="Nueva Categoría"
            variant="outlined"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            fullWidth
          />
          <Button onClick={handleAddCategory} variant="contained" color="primary" sx={{ minWidth: { sm: 128 } }}>
            Agregar
          </Button>
        </Box>
      </Box>

      {/* Sección para listar categorías */}
      <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: 1 }}>
        <Grid container spacing={2}>
          {categories.map((cat) => (
            <React.Fragment key={cat.id}>
              <Grid item xs={12} sm={7}>
                <Typography variant="h5" sx={{ fontSize: { xs: '1.15rem', md: '1.5rem' }, overflowWrap: 'anywhere' }}>
                  {cat.categoryName}
                </Typography>
              </Grid>
              <Grid
                item
                xs={12}
                sm={5}
                sx={{
                  display: 'flex',
                  justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Button
                  variant="contained"
                  color="warning"
                  onClick={() => openPutDialog(cat)}
                >
                  Modificar
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => openDeleteDialog(cat.id)}
                >
                  Eliminar
                </Button>
              </Grid>
            </React.Fragment>
          ))}
        </Grid>
      </Box>

      {/* Diálogo de confirmación de eliminación */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleDeleteCategory} color="error">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de edición */}
      <Dialog open={putDialogOpen} onClose={closePutDialog}>
        <DialogTitle>Modificar Categoría</DialogTitle>
        <DialogContent>
          <TextField
            label="Nuevo nombre"
            variant="outlined"
            value={editedCategoryName}
            onChange={(e) => setEditedCategoryName(e.target.value)}
            fullWidth
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closePutDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleUpdateCategory} color="success">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminCategories;
