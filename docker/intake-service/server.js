const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));

app.use((req, res, next) => {
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.url} from ${req.headers.origin || 'unknown origin'}`
  );
  next();
});

const mode = (process.env.BLOCKCHAIN_MODE || 'mock').toLowerCase();
const USE_MOCK = mode === 'mock';
const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://backend_api:3000';

// Debug startup info
console.log('DEBUG MODE CHECK:', { mode, USE_MOCK, BACKEND_API_URL });

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'intake_service',
    mode,
    timestamp: Date.now()
  });
});

app.post('/api/intake/manifest', async (req, res) => {
  console.log(`${USE_MOCK ? 'Mock' : 'Live'} intake received manifest:`, req.body);

  if (USE_MOCK) {
    console.log('DEBUG: Running in MOCK mode — generating fake token/tx');
    setTimeout(() => {
      res.json({
        status: 'success',
        carrier: req.body.agent?.carrier || req.body.carrier || 'Unknown',
        token: 'mock-token-' + Math.random().toString(36).substring(2, 10),
        blockchain_tx: '0x' + Math.random().toString(16).substring(2).padEnd(64, '0'),
        timestamp: new Date().toISOString()
      });
    }, 500);
    return;
  }

  try {
    const targetUrl = `${BACKEND_API_URL}/shipment`;
    console.log('DEBUG: Forwarding to backend_api at', targetUrl);

    const apiRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });

    console.log('DEBUG: backend_api responded with status', apiRes.status);
    const data = await apiRes.json();
    console.log('DEBUG: backend_api response body:', data);

    res.status(apiRes.status).json(data);
  } catch (err) {
    console.error('DEBUG: Forwarding to backend_api failed:', err);
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Intake_service listening on port ${PORT} in ${mode.toUpperCase()} mode`);
});
