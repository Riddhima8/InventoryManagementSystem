import express from 'express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();

router.get('/', requireAuth, async (_req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity }]
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items required' });
    }
    // Load products
    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    let total = 0;
    const orderItems = items.map((i) => {
      const p = productMap.get(String(i.productId));
      if (!p) throw new Error('Invalid product');
      const priceAtOrder = p.price;
      total += priceAtOrder * i.quantity;
      return { productId: p._id, quantity: i.quantity, priceAtOrder };
    });

    // Assume all items from same seller (based on first product)
    const firstProduct = productMap.get(String(orderItems[0].productId));
    const sellerEmail = firstProduct.sellerEmail;

    const order = await Order.create({
      items: orderItems,
      total,
      placedBy: req.user.userId,
      sellerEmail,
    });

    // Email seller
    try {
      const lines = orderItems
        .map((i) => {
          const p = productMap.get(String(i.productId));
          return `${p.name} x ${i.quantity} @ ${i.priceAtOrder}`;
        })
        .join('<br/>');
      await sendEmail({
        to: sellerEmail,
        subject: 'New Order Received',
        html: `<p>You have a new order:</p><p>${lines}</p><p>Total: <b>${total}</b></p>`,
        text: `New order. Total ${total}`,
      });
    } catch (e) {
      // Email failure should not block order creation
      console.error('Email send failed:', e.message);
    }

    res.status(201).json(order);
  } catch (e) {
    res.status(400).json({ error: 'Failed to create order' });
  }
});

export default router;


