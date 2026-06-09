import axios from 'axios';
import {
  Box,
  Typography,
  CircularProgress,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  debounce,
  Alert,
  InputAdornment,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
import SearchIcon from "@mui/icons-material/Search";

function CrudProduct() {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState({});
  const [deleteDialogProduct, setDeleteDialogProduct] = useState(false);
  const [editDialogProduct, setEditDialogProduct] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  //buscador
  const [searchText, setSearchText] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

 useEffect(() => {
   if (!searchText) {
     setFilteredProducts(productList); // si no hay búsqueda, mostramos todos
   } else {
     const results = productList.filter((p) =>
       p.name.toLowerCase().includes(searchText.toLowerCase()) ||
       p.code.toLowerCase().includes(searchText.toLowerCase()) ||
       categories
         .find(cat => cat.id === p.categoryId)?.categoryName
         .toLowerCase()
         .includes(searchText.toLowerCase())
     );
     setFilteredProducts(results);
   }
 }, [searchText, productList, categories]);

// Función para buscar productos desde el backend
const handleSearch = async (query) => {
  if (!query) {
    setFilteredProducts(productList);
    return;
  }

  try {
    const res = await axios.get(`${BASE_URL}/product/search?query=${encodeURIComponent(query)}`);
    const updatedProducts = res.data.map((product) => ({
      ...product,
      photos: product.photos.map((photo) => ({
        ...photo,
        url: `${BASE_URL}${photo.url.replace('./', '/')}`,
      })),
    }));
    setFilteredProducts(updatedProducts);
  } catch (error) {
    console.error('Error buscando productos:', error);
    setFilteredProducts([]);
  }
};



  const BASE_URL = 'http://localhost:3001';
  // Eliminar foto del backend y del estado local
const handleDeletePhoto = async (photoId) => {
  try {
    await axios.delete(`${BASE_URL}/photos/${photoId}`);
    setProductToEdit((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== photoId),
    }));
  } catch (error) {
    console.error("Error al eliminar foto:", error);
  }
};
const handleUploadPhotos = async (productId, newPhotos) => {
  if (!newPhotos || newPhotos.length === 0) return;

  const formData = new FormData();
  newPhotos.forEach((file) => {
    formData.append('files', file);
  });

  try {
    const response = await axios.post(
      `${BASE_URL}/photos/product/${productId}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );

    // ✅ Actualizar estado local con las nuevas fotos
    setProductList((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, photos: [...p.photos, ...response.data] }
          : p
      )
    );
  } catch (error) {
    console.error('Error al subir fotos:', error);
  }
};


  useEffect(() => {
    // Cargar productos
    axios
      .get(`${BASE_URL}/product`)
      .then((response) => {
        console.log('Productos cargados:', response.data); // Verifica si stockId existe en los productos
        const updatedProducts = response.data.map((product) => ({
          ...product,
          photos: product.photos.map((photo) => ({
            ...photo,
            url: `${BASE_URL}${photo.url.replace('./', '/')}`,
          })),
        }));
        setProductList(updatedProducts);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error al cargar los productos:', error);
        setLoading(false);
      });

    // Cargar categorías
    axios
      .get(`${BASE_URL}/categories`)
      .then((response) => setCategories(response.data))
      .catch((error) => console.error('Error al cargar las categorías:', error));
  }, []);

  useEffect(() => {
    // Configurar intervalos para cambiar imágenes automáticamente
    const intervals = productList.map((product) =>
      setInterval(() => {
        setActiveImageIndex((prevState) => ({
          ...prevState,
          [product.id]: ((prevState[product.id] || 0) + 1) % product.photos.length,
        }));
      }, 5000)
    );

    return () => intervals.forEach((interval) => clearInterval(interval));
  }, [productList]);

  useEffect(() => {
    // Inicializar índices de imágenes activas
    const initialIndexes = {};
    productList.forEach((product) => {
      initialIndexes[product.id] = 0;
    });
    setActiveImageIndex(initialIndexes);
  }, [productList]);

  // Guardar cambios
const handleEditProduct = async () => {
  if (!productToEdit) return;

  const token = localStorage.getItem("accessToken"); // ⚡ tu token guardado al loguear
  try {

    const response = await axios.put(
      `${BASE_URL}/product/${productToEdit.id}`,
      {
        name: productToEdit.name,
        price: productToEdit.price,
        code: productToEdit.code,
        quantity: productToEdit.stock?.quantity || 0,
        categoryId: categoryId || productToEdit.categoryId,
        expirationDate: productToEdit.expirationDate,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, // 📌 enviamos token
        },
      }
    );


    setProductList((prev) =>
      prev.map((p) =>
        p.id === productToEdit.id ? { ...p, ...response.data } : p
      )
    );

    // 📌 Subir nuevas fotos si hay
    if (productToEdit.newPhotos) {
      await handleUploadPhotos(productToEdit.id, productToEdit.newPhotos);
    }

    closeEditDialog();
  } catch (error) {
    console.error(
      'Error al actualizar producto:',
      error.response?.data || error.message
    );
  }
};

 const openEditProduct = (product) => {
  setProductToEdit({
    ...product,
    expirationDate: product.expirationDate || '', // 📌 agregamos la fecha
  });
  setCategoryId(product.categoryId || '');
  setEditDialogProduct(true);
};


  const closeEditDialog = () => {
    setEditDialogProduct(false);
    setProductToEdit(null);
    setCategoryId('');
  };

  const openDeleteDialog = (product) => {
    setProductToDelete(product);
    setDeleteDialogProduct(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogProduct(false);
    setProductToDelete(null);
  };
const handleDeleteProduct = async () => {
  if (!productToDelete) return;

  const token = localStorage.getItem("accessToken"); // ⚡ tu token guardado al loguear

  try {
    await axios.delete(`${BASE_URL}/product/${productToDelete.id}`, {
      headers: {
        Authorization: `Bearer ${token}`, // 📌 enviamos token
      },
    });

    setProductList((prev) =>
      prev.filter((product) => product.id !== productToDelete.id)
    );
    closeDeleteDialog();
  } catch (error) {
    console.error('Error al eliminar el producto:', error.response?.data || error.message);
    closeDeleteDialog();
  }
};

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box
              sx={{
                p: 3,
                backgroundColor: '#ffffff',
                textAlign: 'center',
                borderRadius: '8px',
                boxShadow: 1,
                mb: 4,
              }}>
                
        <Typography variant="h4"sx={{
      fontWeight: 'bold',       // letras más gruesas
      letterSpacing: '0.05em',  // un poco más de espacio entre letras
      color: '#333',            // color más fuerte
      
    }}
  > Modificar Producto</Typography>
      </Box>
     
      <TextField
        fullWidth
        label="Buscar producto o escanear código"
        variant="outlined"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleSearch(searchText);
          }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "#555" }} />
            </InputAdornment>
          ),
          style: {
            fontSize: "1rem",       // letras más grandes
            fontWeight: 500,        // más gruesas
            color: "#000",          // texto oscuro
          },
        }}
        InputLabelProps={{
          style: {
            fontSize: "1rem",       // label más grande
            color: "#444",
          },
        }}
        sx={{
          mb: 4,
          backgroundColor: "#fff",  // fondo blanco tipo buscador
          borderRadius: 2,          // bordes redondeados
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)", // sombra suave
        }}
      />



      <Grid container spacing={3}>
        {filteredProducts.map((product) => (
          <Grid item xs={12} sm={6} md={4} key={product.id}>
            <Card sx={{ overflow: 'hidden', position: 'relative' }}>
              {product.photos.length > 0 ? (
                <Box sx={{ position: 'relative', overflow: 'hidden', height: 200 }}>
                  <CardMedia
                    component="img"
                    image={product.photos[activeImageIndex[product.id]]?.url || ''}
                    alt={product.name}
                    sx={{
                      height: '100%',
                      width: '100%',
                      objectFit: 'contain',
                      transition: 'all 0.5s ease',
                    }}
                  />
                </Box>
              ) : (
                <CardMedia
                  component="div"
                  sx={{
                    height: 200,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: '#e0e0e0',
                    color: '#757575',
                  }}
                >
                  Sin imagen
                </CardMedia>
              )}
              <CardContent>
                <Typography variant="h5">{product.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Precio: ${new Intl.NumberFormat('es-AR', { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  }).format(product.price)}
                </Typography>
                <Typography variant="body2">Código: {product.code}</Typography>
                <Typography variant="body2" color="text.secondary">
                    Cantidad: {product.stock?.quantity ?? 0}
                  </Typography>

                  {/* Alerta según stock */}
                  {product.stock?.quantity === 0 && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                      Sin stock
                    </Alert>
                  )}
                  {product.stock?.quantity > 0 && product.stock?.quantity <= 5 && (
                    <Alert severity="warning" sx={{ mt: 1 }}>
                      ¡Stock bajo!
                    </Alert>
                  )}
                <Typography variant="body2">
                  Categoría: {product.category?.categoryName || 'Sin categoría'}
                </Typography>
                <Typography variant="body2">
                  F de V: {product.expirationDate}
                </Typography>
                <Typography variant="body2">
                  Creado el: {new Date(product.createAt).toLocaleDateString()}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => openEditProduct(product)}
                >
                  Modificar
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => openDeleteDialog(product)}
                >
                  Eliminar
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Diálogo para editar */}
      <Dialog open={editDialogProduct} onClose={closeEditDialog}>
        <DialogTitle>Modificar Producto</DialogTitle>
        <DialogContent>
          <TextField
            label="Nombre"
            fullWidth
            margin="normal"
            value={productToEdit?.name || ''}
            onChange={(e) =>
              setProductToEdit((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <TextField
            label="Precio"
            type="number"
            fullWidth
            margin="normal"
            value={productToEdit?.price || ''}
            onChange={(e) =>
              setProductToEdit((prev) => ({ ...prev, price: e.target.value }))
            }
          />
          <TextField
            label="Código"
            fullWidth
            margin="normal"
            value={productToEdit?.code || ''}
            onChange={(e) =>
              setProductToEdit((prev) => ({ ...prev, code: e.target.value }))
            }
          />
          <TextField
              label="Cantidad"
              type="number"
              fullWidth
              margin="normal"
              value={productToEdit?.stock?.quantity || ''}
              onChange={(e) =>
                setProductToEdit((prev) => ({
                  ...prev,
                  stock: {
                    ...prev.stock,
                    quantity: e.target.value,
                  },
                }))
              }
            />
            <TextField
              label="Fecha de vencimiento"
              type="date"
              value={productToEdit?.expirationDate || ''}
              onChange={(e) =>
                setProductToEdit((prev) => ({
                  ...prev,
                  expirationDate: e.target.value,
                }))
              }
              fullWidth
              margin="normal"
            />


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
          <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1">Fotos actuales</Typography>
              <Grid container spacing={2}>
                {productToEdit?.photos?.map((photo) => (
                  <Grid item xs={4} key={photo.id} sx={{ position: 'relative' }}>
                    <Card>
                      <CardMedia
                        component="img"
                        height="100"
                        image={photo.url}
                        alt="Foto producto"
                        sx={{ objectFit: 'contain' }}
                      />
                      <IconButton
                        size="small"
                        color="error"
                        sx={{ position: 'absolute', top: 5, right: 5, backgroundColor: '#fff' }}
                        onClick={() => handleDeletePhoto(photo.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
            {/* Subir nuevas fotos */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1">Agregar nuevas fotos</Typography>
              <input
                type="file"
                multiple
                onChange={(e) =>
                  setProductToEdit((prev) => ({
                    ...prev,
                    newPhotos: Array.from(e.target.files),
                  }))
                }
              />

              {productToEdit?.newPhotos?.length > 0 && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {productToEdit.newPhotos.map((file, index) => (
                    <Grid item xs={4} key={index}>
                      <Card>
                        <CardMedia
                          component="img"
                          height="100"
                          image={URL.createObjectURL(file)} // 👈 previsualización
                          alt={`Nueva foto ${index + 1}`}
                          sx={{ objectFit: 'contain' }}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
           
        </DialogContent>
        <DialogActions>
          <Button onClick={closeEditDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleEditProduct} color="primary">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo para eliminar */}
      <Dialog open={deleteDialogProduct} onClose={closeDeleteDialog}>
        <DialogTitle>Eliminar Producto</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas eliminar el producto "{productToDelete?.name}"? 
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleDeleteProduct} color="error">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CrudProduct;
