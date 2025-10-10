// docker/backend-api/server.js
// Backend API service for SafeShipping
// Usage: Handles incoming webhook/receiver requests and basic health checks
// Directory context: docker/backend-api

const express = require('express');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Environment variables
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.SAFESHIP_API_KEY || 'dev-key';

// Health check route
app.get('/', (req, res) => {
  res.send('SafeShipping Backend API is running');
});

// Example receiver endpoint
app.post('/receiver', (req, res) => {
  const receivedKey = req.headers['x-api-key'];

  if (receivedKey !== API_KEY) {
    console.warn('Unauthorized request received');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  console.log('📦 Incoming payload:', req.body);

  // TODO: Add your SafeShipping processing logic here
  // e.g., store in DB, trigger workflow, forward to another service

  res.status(200).json({ status: 'success', received: true });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SafeShipping Backend API listening on port ${PORT}`);
});
