import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { getAuthToken, getUser } from '../lib/auth.js';

const API = import.meta.env.VITE_API_URL || '/api';

function useApi() {
  const token = getAuthToken();
  return axios.create({
    baseURL: API,
    headers: { Authorization: `Bearer ${token}` }
  });
}

export default function ProductsPage() {
  const api = useApi();
  const user = useMemo(() => getUser(), []);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', sku: '', price: '', quantity: '', sellerEmail: '' });

  const load = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  useEffect(() => { load(); }, []);

  const submit = async () => {
    const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
    if (editing) {
      await api.put(`/products/${editing._id}`, payload);
    } else {
      await api.post('/products', payload);
    }
    setOpen(false);
    setEditing(null);
    setForm({ name: '', sku: '', price: '', quantity: '', sellerEmail: '' });
    load();
  };

  const remove = async (p) => {
    await api.delete(`/products/${p._id}`);
    load();
  };

  return (
    <>
      <Box display="flex" alignItems="center" mb={2}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Products</Typography>
        {user?.role === 'admin' && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add</Button>
        )}
      </Box>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Seller Email</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map(p => (
              <TableRow key={p._id}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.sku}</TableCell>
                <TableCell>{p.price}</TableCell>
                <TableCell>{p.quantity}</TableCell>
                <TableCell>{p.sellerEmail}</TableCell>
                <TableCell align="right">
                  {user?.role === 'admin' && (
                    <>
                      <IconButton onClick={() => { setEditing(p); setForm({ name: p.name, sku: p.sku, price: p.price, quantity: p.quantity, sellerEmail: p.sellerEmail }); setOpen(true); }}><EditIcon /></IconButton>
                      <IconButton color="error" onClick={() => remove(p)}><DeleteIcon /></IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editing ? 'Edit' : 'Add'} Product</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <TextField type="number" label="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <TextField type="number" label="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <TextField label="Seller Email" value={form.sellerEmail} onChange={(e) => setForm({ ...form, sellerEmail: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submit}>{editing ? 'Save' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}


