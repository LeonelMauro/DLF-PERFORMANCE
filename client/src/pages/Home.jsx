import axios from 'axios'
import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Box, Typography, Grid, CardContent, Card, CardActionArea, CardMedia, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import auto from '../assets/img/fondo-de-pantalla-auto.jpg';
import moto from '../assets/img/moto.jpg';
import logo from '../assets/img/logo.jpeg';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [productList, setProductList] = useState([]);
  const navigate = useNavigate();

  const BASE_URL = 'http://localhost:3001';

  useEffect(() => {
    axios.get(`${BASE_URL}/categories`)
      .then((response) => setCategories(response.data))
      .catch((error) => console.error('Error al cargar las categorías:', error));

    axios.get(`${BASE_URL}/product`)
      .then((response) => {
        const updatedProducts = response.data.map((product) => ({
          ...product,
          photos: product.photos.map((photo) => ({
            ...photo,
            url: `${BASE_URL}${photo.url.replace('./', '/')}`,
          })),
        }));
        setProductList(updatedProducts);
      })
      .catch((error) => console.error('Error al cargar los productos:', error));
  }, []);

  const images = [auto, moto, logo];

  // --- Filtros ---
  const hoy = new Date();

  // Próximos a vencer (dentro de 10 días)
  const productosPorVencer = productList.filter((p) => {
    if (!p.expirationDate) return false;
    const fechaVencimiento = new Date(p.expirationDate);
    const diffTime = fechaVencimiento - hoy;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return diffDays > 0 && diffDays <= 30;
  });

  // Poco stock (5 o menos)
  const productosPocoStock = productList.filter((p) => p.stock?.quantity !== undefined && p.stock.quantity <= 5);

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', p: { xs: 1.5, sm: 2.5, md: 4 } }}>
      
      {/* Carrusel */}
      <Box sx={{ width: '100%', overflow: 'hidden', marginBottom: 4 }}>
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          loop={true}
          autoplay={{ delay: 3000 }}
          navigation
          pagination={{ clickable: true }}
          style={{ width: '100%', height: 'auto' }}
        >
          {images.map((image, index) => (
            <SwiperSlide key={index} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Box
                component="img"
                src={image}
                alt={`Slide ${index}`}
                sx={{
                  width: 'auto',
                  height: 'auto',
                  maxWidth: '100%',
                  maxHeight: '90vh',
                  objectFit: 'contain'
                }}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </Box>

      {/* Productos próximos a vencer */}
      {productosPorVencer.length > 0 && (
        <>
          <Typography variant="h4" sx={{ textAlign: 'center', marginTop: 5, marginBottom: 2, fontWeight: 'bold', color: 'grey', fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
            ⚠️ Productos próximos a vencer
          </Typography>
          <Grid container spacing={3}>
            {productosPorVencer.map((product) => (
              <Grid item xs={12} sm={6} md={4} key={product.id}>
                <Card>
                  {product.photos?.[0] && (
                    <CardMedia
                      component="img"
                      height="180"
                      image={product.photos[0].url}
                      alt={product.name}
                    />
                  )}
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{product.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Precio: ${new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(product.price)}
                    </Typography>
                    <Typography variant="body2">Cantidad: {product.stock?.quantity ?? 0}</Typography>
                    <Alert severity="warning" sx={{ mt: 1 }}>
                      Vence el {new Date(product.expirationDate).toLocaleDateString()}
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Productos con poco stock */}
      {productosPocoStock.length > 0 && (
        <>
          <Typography variant="h4" sx={{ textAlign: 'center', marginTop: 5, marginBottom: 2, fontWeight: 'bold', color: 'grey', fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
            🛑 Productos con poco stock
          </Typography>
          <Grid container spacing={3}>
            {productosPocoStock.map((product) => (
              <Grid item xs={12} sm={6} md={4} key={product.id}>
                <Card>
                  {product.photos?.[0] && (
                    <CardMedia
                      component="img"
                      height="180"
                      image={product.photos[0].url}
                      alt={product.name}
                    />
                  )}
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{product.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Precio: ${new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 }).format(product.price)}
                    </Typography>
                    <Alert severity="error" sx={{ mt: 1 }}>
                      Stock actual: {product.stock?.quantity ?? 0}
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Sección categorías */}
      <Typography variant="h2" sx={{ textAlign: 'center', marginTop: 5, marginBottom: 2, fontWeight: 'bold', fontSize: { xs: '2rem', md: '3.75rem' } }}>
        Categorías
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ textAlign: 'center', marginBottom: 3 }}>
        Explora nuestras categorías principales
      </Typography>

      <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
        {categories.map((cat) => (
          <Grid item xs={12} sm={6} md={4} key={cat.id}>
            <Card>
              <CardActionArea
                onClick={() => navigate(`/products?categoryId=${cat.id}`)}
                sx={{
                  padding: 2,
                  textAlign: 'center',
                  backgroundColor: categoryId === cat.id ? '#f0f0f0' : 'white',
                  '&:hover': { backgroundColor: '#e0e0e0' },
                }}
              >
                <CardContent>
                  <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '2.125rem' }, overflowWrap: 'anywhere' }}>
                    {cat.categoryName}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

    </Box>
  );
};

export default Home;
