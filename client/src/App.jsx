import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Headers from './components/headers';
import Register from './components/register';
import Login from './components/login';
import Home from './pages/Home';
import AdminCategories from './pages/Category';
import Products from './pages/Products';
import ProductList from './pages/ProductsList';
import CompanyHistory from './components/CompanyHistory';
import Factura from './pages/Factura';
import './fonts.css'; // Asegúrate de que esta hoja de estilos cargue correctamente
import Statistics from './pages/Statistics';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Profile from './pages/Profile';
import CrudProduct from './pages/CrudProduct';
import Provider from './pages/Provider';
import PurchaseForm from './pages/PurchaseForm';
import Purchases from './pages/Purchases';

// Crear un tema personalizado con "regular italic 400"
const theme = createTheme({
  typography: {
    fontFamily: 'Poppins, sans-serif',
    allVariants: {
      fontStyle: 'italic', // Configuración general
      fontWeight: 300, // Configuración general
    },
    body1: {
      fontStyle: 'italic', // Solo afecta a body1
      fontWeight: 800, // Solo afecta a body1
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Headers />
          <Box
            component="main"
            sx={{
              pt: { xs: 8, md: 14 },
              px: { xs: 1.5, sm: 2.5, md: 3 },
              pb: 3,
              minWidth: 0,
            }}
          >
            <Routes>
              {/* Auth */}
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protegidas */}
              <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/category" element={<ProtectedRoute roles={["admin"]}><AdminCategories /></ProtectedRoute>} />
              <Route path="/product" element={<ProtectedRoute roles={["empleado","admin"]}><Products /></ProtectedRoute>} />
              <Route path="/productsCrud" element={<ProtectedRoute roles={["admin"]}><CrudProduct /></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
              <Route path="/estadisticas" element={<ProtectedRoute roles={["admin"]}><Statistics /></ProtectedRoute>} />
              <Route path="/proveedores" element={<ProtectedRoute roles={["admin","empleado",]}><Provider /></ProtectedRoute>} />
              <Route path="/factura" element={<ProtectedRoute roles={["empleado","admin"]}><Factura /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/purchases/new" element={<ProtectedRoute><PurchaseForm /></ProtectedRoute>} />
              <Route path="/purchases" element={<ProtectedRoute><Purchases /></ProtectedRoute>} />
              {/* Públicas */}
              <Route path="/historia" element={<CompanyHistory />} />
            </Routes>
          </Box>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
