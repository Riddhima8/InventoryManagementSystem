import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { sendEmail } from '../utils/email.js';

const router = express.Router();

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

router.post('/request-otp', async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const otp = generateOtp();
    const expires = new Date(Date.now() + 5 * 60 * 1000);

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, name, role: 'seller' });
    }
    user.otpCode = otp;
    user.otpExpiresAt = expires;
    await user.save();

    // Send OTP via email
    try {
      const masked = email.replace(/(^.).+(@.*$)/, (_, a, b) => a + '***' + b);
      await sendEmail({
        to: email,
        subject: 'Your OTP Code',
        html: `<p>Your OTP code is <b>${otp}</b>. It expires in 5 minutes.</p>`,
        text: `Your OTP code is ${otp}. It expires in 5 minutes.`,
      });
      res.json({ ok: true, message: `OTP sent to ${masked}` });
    } catch (e) {
      // If email config is missing, avoid leaking the OTP; still respond generically
      res.json({ ok: true, message: 'OTP generated' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Failed to request OTP' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });
    const user = await User.findOne({ email });
    if (!user || !user.otpCode || !user.otpExpiresAt) {
      return res.status(400).json({ error: 'OTP not requested' });
    }
    if (user.otpCode !== otp || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    const token = jwt.sign({ userId: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
  } catch (e) {
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

export default router;


