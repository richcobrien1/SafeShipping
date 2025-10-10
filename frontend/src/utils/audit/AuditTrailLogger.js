// src/utils/audit/AuditTrailLogger.js
// This module provides a function to log user actions for audit trails.
// Use: import { fetch } from 'node-fetch';

export const logUserAction = ({ source, role, timestamp, action }) => {
  const auditPayload = {
    source,
    role,
    timestamp: timestamp.toISOString(),
    action,
  };
  try {
    return fetch(`${import.meta.env.VITE_API_BASE_URL}/audit`, {
      method: 'POST',
      body: JSON.stringify(auditPayload),
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.warn('Audit logging failed:', err);
  }
};

