import React, { useState, useEffect } from 'react';
import AppBar from '@mui/material/AppBar';
import {
  Box,
  Button,
  IconButton,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  TextField,
  Menu,
  MenuItem,
  Divider,
  Toolbar,
  useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/img/LogoNegocio.jpeg';
import PermIdentityIcon from '@mui/icons-material/PermIdentity';
import ShoppingCart from '@mui/icons-material/ShoppingCart';
import MenuIcon from '@mui/icons-material/Menu';
import { useCart } from './CartContext';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleCart = () => setCartOpen(!cartOpen);
  const toggleNav = () => setNavOpen(!navOpen);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    logout();
    navigate('/');
  };

  const buttonsAdmin = [
    { label: 'Estadísticas', to: '/estadisticas' },
    { label: 'Productos', to: '/products' },
    { label: 'Ingresos', to: '/purchases' },
    { label: 'Proveedores', to: '/proveedores' },
    { label: 'Categorías', to: '/category' },
    { label: 'Crud productos', to: '/productsCrud' },
    { label: 'New user', to: '/register' },

  ];

  const buttonsEmpleado = [
    { label: 'Productos', to: '/products' },
    { label: 'Proveedores', to: '/proveedores' },
    { label: 'Ingresos', to: '/purchases' }
  ];

  const buttonsToRender = user?.tipo === 'admin' ? buttonsAdmin : buttonsEmpleado;
  const navButtons = [{ label: 'Inicio', to: '/home' }, ...buttonsToRender];

  const goTo = (path) => {
    setNavOpen(false);
    navigate(path);
  };

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          bgcolor: 'black',
          color: 'white',
          boxShadow: scrolled ? 4 : 1,
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 64, md: scrolled ? 60 : 76 },
            px: { xs: 1.5, sm: 2, md: 3 },
            gap: 1,
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 88 }}>
            {!isDesktop && (
              <IconButton color="inherit" onClick={toggleNav} aria-label="Abrir navegación">
                <MenuIcon />
              </IconButton>
            )}
          </Box>

          <Button component={Link} to="/home" sx={{ p: 0 }}>
            <Box
              component="img"
              src={logo}
              alt="Logo"
              sx={{
                display: 'block',
                height: { xs: 52, md: scrolled ? 56 : 72 },
                width: { xs: 78, md: scrolled ? 88 : 116 },
                objectFit: 'cover',
              }}
            />
          </Button>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', minWidth: 88 }}>
            {user && (
              <>
                <IconButton color="inherit" onClick={handleMenuOpen}>
                  <PermIdentityIcon sx={{ fontSize: { xs: 28, md: 34 } }} />
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                >
                  <MenuItem onClick={() => { handleMenuClose(); navigate('/profile'); }}>
                    Perfil
                  </MenuItem>
                  {user.tipo === 'admin' && (
                    <MenuItem onClick={() => { handleMenuClose(); navigate('/register'); }}>
                      Crear usuario
                    </MenuItem>
                  )}
                  <MenuItem onClick={() => { handleMenuClose(); handleLogout(); }}>
                    Cerrar sesión
                  </MenuItem>

                </Menu>
              </>
            )}

            <IconButton color="inherit" onClick={toggleCart}>
              <Badge badgeContent={cart.length} color="secondary">
                <ShoppingCart sx={{ fontSize: { xs: 28, md: 34 } }} />
              </Badge>
            </IconButton>
          </Box>
        </Toolbar>

        {isDesktop && (
          <Toolbar
            sx={{
              minHeight: 44,
              bgcolor: 'white',
              color: 'black',
              justifyContent: 'center',
              gap: 0.5,
              px: 2,
              overflowX: 'auto',
            }}
          >
            {navButtons.map((btn) => (
              <Button
                key={btn.to}
                component={Link}
                to={btn.to}
                sx={{
                  color: 'black',
                  fontWeight: 'bold',
                  fontSize: { md: '0.82rem', lg: '0.95rem' },
                  px: { md: 1.25, lg: 2 },
                  whiteSpace: 'nowrap',
                }}
              >
                {btn.label}
              </Button>
            ))}
          </Toolbar>
        )}
      </AppBar>

      <Drawer anchor="left" open={navOpen} onClose={toggleNav}>
        <Box sx={{ width: { xs: 280, sm: 320 }, pt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1 }}>
            <Box component="img" src={logo} alt="Logo" sx={{ width: 64, height: 44, objectFit: 'cover' }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              DLF Performance
            </Typography>
          </Box>
          <Divider />
          <List>
            {navButtons.map((btn) => (
              <ListItem key={btn.to} disablePadding>
                <ListItemButton onClick={() => goTo(btn.to)}>
                  <ListItemText primary={btn.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          {user && (
            <>
              <Divider />
              <List>
                <ListItem disablePadding>
                  <ListItemButton onClick={() => goTo('/profile')}>
                    <ListItemText primary="Perfil" />
                  </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                  <ListItemButton onClick={handleLogout}>
                    <ListItemText primary="Cerrar sesión" />
                  </ListItemButton>
                </ListItem>
              </List>
            </>
          )}
        </Box>
      </Drawer>

      {/* Drawer carrito */}
      <Drawer anchor="right" open={cartOpen} onClose={toggleCart}>
        <Box sx={{ width: { xs: '100vw', sm: 360 }, maxWidth: '100vw', p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Carrito de compras
          </Typography>
          {cart.length > 0 ? (
            <List>
              {cart.map((product) => (
                <ListItem
                  key={product.id}
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    gap: 1.5,
                    px: 0,
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body1">{product.name}</Typography>
                    <Typography variant="body2">
                      Precio: ${product.price.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </Typography>
                    <TextField
                      type="number"
                      value={product.quantity}
                      onChange={(e) => updateQuantity(product.id, parseInt(e.target.value) || 1)}
                      inputProps={{ min: 1 }}
                      size="small"
                      sx={{ mt: 0.5, width: 80 }}
                    />
                  </Box>
                  <Button
                    variant="contained"
                    color="error"
                    size="small"
                    onClick={() => removeFromCart(product.id)}
                    sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
                  >
                    Eliminar
                  </Button>
                </ListItem>
              ))}
              <Button variant="contained" color="primary" fullWidth sx={{ mt: 2 }} component={Link} to="/factura">
                Generar Factura
              </Button>
            </List>
          ) : (
            <Typography>No hay productos en el carrito.</Typography>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default Header;
