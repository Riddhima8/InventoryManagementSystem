import React, { useMemo, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import LoginPage from './pages/LoginPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import { getAuthToken, getUser, logout } from './lib/auth.js';

function PrivateRoute({ children }) {
  const token = getAuthToken();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const user = useMemo(() => getUser(), [tick]);

  const handleLogout = () => {
    logout();
    setTick((x) => x + 1);
    navigate('/login');
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Inventory</Typography>
          {user ? (
            <>
              <Button color="inherit" component={Link} to="/products">Products</Button>
              <Button color="inherit" component={Link} to="/orders">Orders</Button>
              <Typography sx={{ mx: 2 }}>{user.email} ({user.role})</Typography>
              <Button color="inherit" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login">Login</Button>
          )}
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 3 }}>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={() => setTick(x => x + 1)} />} />
          <Route path="/products" element={<PrivateRoute><ProductsPage /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to={user ? '/products' : '/login'} replace />} />
        </Routes>
      </Container>
    </>
  );
}


