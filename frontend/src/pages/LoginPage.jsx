import React, { useState } from 'react';
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import axios from 'axios';
import { setAuthToken } from '../lib/auth.js';

const API = import.meta.env.VITE_API_URL || '/api';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');

  const requestOtp = async () => {
    const res = await axios.post(`${API}/auth/request-otp`, { email, name });
    setMessage(res.data.message || 'OTP sent');
    setStep(2);
  };

  const verifyOtp = async () => {
    const res = await axios.post(`${API}/auth/verify-otp`, { email, otp });
    setAuthToken(res.data.token);
    onLogin?.();
  };

  return (
    <Box display="flex" justifyContent="center" mt={8}>
      <Paper sx={{ p: 4, maxWidth: 420, width: '100%' }}>
        <Typography variant="h5" mb={2}>Login with OTP</Typography>
        <Stack spacing={2}>
          {step === 1 ? (
            <>
              <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <TextField label="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
              <Button variant="contained" onClick={requestOtp} disabled={!email}>Request OTP</Button>
            </>
          ) : (
            <>
              <Typography color="text.secondary">{message}</Typography>
              <TextField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
              <Button variant="contained" onClick={verifyOtp} disabled={!otp}>Verify</Button>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}


