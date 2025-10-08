import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { getAuthToken, getUser } from '../lib/auth.js';

const API = import.meta.env.VITE_API_URL || '/api';

function useApi() {
  const token = getAuthToken();
  return axios.create({ baseURL: API, headers: { Authorization: `Bearer ${token}` } });
}

export default function OrdersPage() {
  const api = useApi();
  const user = useMemo(() => getUser(), []);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([{ productId: '', quantity: 1 }]);

  const load = async () => {
    const [o, p] = await Promise.all([
      api.get('/orders'),
      api.get('/products'),
    ]);
    setOrders(o.data);
    setProducts(p.data);
  };

  useEffect(() => { load(); }, []);

  const addItem = () => setItems([...items, { productId: '', quantity: 1 }]);
  const setItem = (idx, patch) => setItems(items.map((it, i) => i === idx ? { ...it, ...patch } : it));

  const submit = async () => {
    const payload = { items: items.filter(i => i.productId && i.quantity > 0) };
    await api.post('/orders', payload);
    setOpen(false);
    setItems([{ productId: '', quantity: 1 }]);
    load();
  };

  return (
    <>
      <Box display="flex" alignItems="center" mb={2}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Orders</Typography>
        {user?.role === 'admin' && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>New Order</Button>
        )}
      </Box>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Seller Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(o => (
              <TableRow key={o._id}>
                <TableCell>{o._id}</TableCell>
                <TableCell>{o.total}</TableCell>
                <TableCell>{o.sellerEmail}</TableCell>
                <TableCell>{o.status}</TableCell>
                <TableCell>{new Date(o.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Place Order</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {items.map((it, idx) => (
              <Stack key={idx} direction="row" spacing={2}>
                <TextField select fullWidth label="Product" value={it.productId} onChange={(e) => setItem(idx, { productId: e.target.value })}>
                  {products.map(p => (
                    <MenuItem key={p._id} value={p._id}>{p.name} - {p.sku}</MenuItem>
                  ))}
                </TextField>
                <TextField type="number" label="Qty" value={it.quantity} onChange={(e) => setItem(idx, { quantity: Number(e.target.value) })} />
              </Stack>
            ))}
            <Button onClick={addItem}>Add another item</Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit}>Submit</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}


