// backend_api/server.js

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// --- Persistent storage for transactions ---
const TRANSACTIONS_FILE = path.join(process.cwd(), 'transactions.json');
let transactions = [];

// Load transactions from file
function loadTransactions() {
  try {
    if (fs.existsSync(TRANSACTIONS_FILE)) {
      const data = fs.readFileSync(TRANSACTIONS_FILE, 'utf8');
      transactions = JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading transactions:', err);
    transactions = [];
  }
}

// Save transactions to file
function saveTransactions() {
  try {
    fs.writeFileSync(TRANSACTIONS_FILE, JSON.stringify(transactions, null, 2));
  } catch (err) {
    console.error('Error saving transactions:', err);
  }
}

// Load on startup
loadTransactions();

// --- In-memory store for mock audit records ---
const auditLog = [];

// --- Helper to create a mock audit record ---
function createMockAuditRecord(overrides = {}) {
  return {
    id: 'AUD-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
    carrier: overrides.carrier || ['FedEx', 'UPS', 'DHL'][Math.floor(Math.random() * 3)],
    origin: overrides.origin || 'Denver, CO',
    destination: overrides.destination || 'San Diego, CA',
    contents: overrides.contents || ['Books', 'Electronics'],
    blockchain_tx: '0x' + Math.random().toString(16).substring(2).padEnd(64, '0'),
    timestamp: overrides.timestamp || new Date().toISOString(),
    status: overrides.status || 'delivered'
  };
}

// --- GET /audit ---
// Returns stored audit log if available, otherwise seeds with mock data
app.get('/audit', (req, res) => {
  console.log('GET /audit hit');
  if (auditLog.length > 0) {
    return res.json({
      status: 'ok',
      message: 'Current audit log',
      data: auditLog
    });
  }
  const mockData = Array.from({ length: 5 }, () => createMockAuditRecord());
  res.json({
    status: 'ok',
    message: 'Mock audit data',
    data: mockData
  });
});

// --- POST /audit ---
// 1. If payload looks like a real audit event, store it
// 2. Otherwise treat as filter request
app.post('/audit', (req, res) => {
  console.log('POST /audit hit — received:', req.body);

  if (req.body && (req.body.source || req.body.action)) {
    const newRecord = createMockAuditRecord({
      carrier: req.body.carrier,
      origin: req.body.origin,
      destination: req.body.destination,
      contents: req.body.contents,
      timestamp: req.body.timestamp || new Date().toISOString(),
      status: req.body.status || 'pending'
    });
    auditLog.unshift(newRecord);
    return res.json({
      status: 'ok',
      message: 'Audit event logged',
      data: newRecord
    });
  }

  const { carrier, status } = req.body || {};
  let filtered = [...auditLog];

  if (carrier) {
    filtered = filtered.filter(r => r.carrier?.toLowerCase() === carrier.toLowerCase());
  }
  if (status) {
    filtered = filtered.filter(r => r.status?.toLowerCase() === status.toLowerCase());
  }

  res.json({
    status: 'ok',
    message: 'Filtered audit log',
    filters: req.body || {},
    data: filtered
  });
});

// --- Alias /api/audit to /audit ---
app.get('/api/audit', (req, res) => {
  console.log('GET /api/audit hit — aliasing to /audit');
  res.redirect(307, '/audit');
});
app.post('/api/audit', (req, res) => {
  console.log('POST /api/audit hit — aliasing to /audit');
  res.redirect(307, '/audit');
});

// --- Example shipment endpoint (mock mode) ---
app.post('/shipment', async (req, res) => {
  try {
    // Simulate a short processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Build a realistic mock blockchain response
    const mockResponse = {
      status: 'success',
      carrier: req.body.agent?.carrier || req.body.carrier || 'Unknown',
      token: 'mock-live-token-' + Math.random().toString(36).substring(2, 10),
      blockchain_tx: '0x' + Math.random().toString(16).substring(2).padEnd(64, '0'),
      timestamp: new Date().toISOString(),
      contract_id: 'demo-contract-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
      summary: `Shipment from ${req.body.origin || 'Unknown'} to ${req.body.destination || 'Unknown'} via ${req.body.agent?.carrier || req.body.carrier || 'Unknown'}`
    };

    // Record transaction
    const transaction = {
      id: 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      type: 'shipment',
      payload: req.body,
      response: mockResponse,
      timestamp: new Date().toISOString()
    };
    transactions.unshift(transaction);
    saveTransactions();

    console.log('DEBUG: Returning stubbed blockchain response:', mockResponse);
    res.json(mockResponse);
  } catch (err) {
    console.error('Shipment creation failed:', err);
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// --- POST /api/manifest ---
// Handle manifest submission
app.post('/api/manifest', async (req, res) => {
  try {
    console.log('POST /api/manifest received:', req.body);

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock response
    const mockResponse = {
      status: 'success',
      message: 'Manifest submitted successfully',
      token: 'mock-manifest-token-' + Math.random().toString(36).substring(2, 10),
      blockchain_tx: '0x' + Math.random().toString(16).substring(2).padEnd(64, '0'),
      timestamp: new Date().toISOString(),
      summary: `Manifest for carrier ${req.body.agent?.carrier || req.body.carrier || 'Unknown'} with ${req.body.contents ? req.body.contents.length : 0} items`
    };

    // Record transaction
    const transaction = {
      id: 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      type: 'manifest',
      payload: req.body,
      response: mockResponse,
      timestamp: new Date().toISOString()
    };
    transactions.unshift(transaction);
    saveTransactions();

    console.log('DEBUG: Returning manifest response:', mockResponse);
    res.json(mockResponse);
  } catch (err) {
    console.error('Manifest submission failed:', err);
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// --- GET /transactions ---
// Retrieve historical list of transactions
app.get('/transactions', (req, res) => {
  console.log('GET /transactions hit');
  res.json({
    status: 'ok',
    message: 'Historical transactions',
    data: transactions
  });
});

// --- Alias /api/transactions to /transactions ---
app.get('/api/transactions', (req, res) => {
  console.log('GET /api/transactions hit — aliasing to /transactions');
  res.redirect(307, '/transactions');
});

// --- Health check ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend API is running' });
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Backend API listening on port ${PORT}`);
});
