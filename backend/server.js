import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectToDatabase } from './src/config/db.js';
import authRoutes from './src/routes/auth.js';
import productRoutes from './src/routes/products.js';
import orderRoutes from './src/routes/orders.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 4000;

function validateEnv() {
  const errors = [];
  if (!process.env.JWT_SECRET) errors.push('JWT_SECRET is not set');
  if (!process.env.MONGODB_URI) errors.push('MONGODB_URI is not set');
  if (errors.length) {
    console.error('Environment validation failed:\n - ' + errors.join('\n - '));
    return false;
  }
  return true;
}

async function connectWithRetries(maxRetries = 5, delayMs = 2000) {
  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      await connectToDatabase();
      console.log('Connected to MongoDB');
      return;
    } catch (err) {
      attempt += 1;
      const willRetry = attempt <= maxRetries;
      console.error(`MongoDB connection failed (attempt ${attempt}/${maxRetries}).`, err.message);
      if (!willRetry) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function start() {
  if (!validateEnv()) process.exit(1);
  try {
    await connectWithRetries();
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server after retries:', err);
    process.exit(1);
  }
}

start();


