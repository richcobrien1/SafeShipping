import React, { useContext, useState } from 'react';
import { Box, Typography, Button, Divider, Container } from '@mui/material';
import TextareaAutosize from '@mui/material/TextareaAutosize';
import { UserContext } from '../context/UserProvider';
import { useAuth } from '../auth/AuthContext';
import CryoFeedback from '../components/intake/CryoFeedback';
import IntakeCoreForm from '../components/intake/IntakeCoreForm';
import { logUserAction } from '../utils/audit/AuditTrailLogger';
import { t } from '../locales/index';

const SafeShippingIntakeForm = ({ title }) => {
  const { userRole, userLocale } = useContext(UserContext);
  const { language } = useAuth();

  const [feedbackStatus, setFeedbackStatus] = useState('idle');
  const [apiPayload, setApiPayload] = useState('');
  const [apiResponse, setApiResponse] = useState(null);

  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    weight: '',
    insurance: false,
    shipment_id: '',
    carrier: '',
    departure_time: '',
    arrival_time: '',
    fragility: '',
    sender: '',
    receiver: '',
    priority: '',
    contract_hash: '',
    customs_clearance: '',
    transportMode: '',
    contents: '',
    departure_location: '',
    arrival_location: '',
    status_dispatch: '',
    status_transit: '',
    status_delivery: '',
  });

  // 🔁 Field updater + manifest preview sync
  const updateField = (field, value) => {
    const next = { ...formData, [field]: value };
    const manifest = Object.entries(next).reduce((acc, [key, val]) => {
      const valid = Array.isArray(val) ? val.length > 0 : val !== '';
      if (valid) acc[key] = val;
      return acc;
    }, {});
    setFormData(next);
    setApiPayload(JSON.stringify(manifest, null, 2));
  };

  // 🔁 Manifest paste hydration
  const handleManifestPaste = (e) => {
    const raw = e.target.value;
    setApiPayload(raw);

    let parsed;
    try {
      parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch (err) {
      console.warn('[ManifestPaste] JSON parse error:', err);
      parsed = {}; // fallback to empty object
    }

    const safe = Object.entries(parsed).reduce((acc, [key, val]) => {
      acc[key] = val ?? '';
      return acc;
    }, {});

    setFormData(prev => ({ ...prev, ...safe }));
  };

  const handleFormSubmit = async () => {
    console.log('handleFormSubmit called');

    logUserAction({
      source: 'manual',
      role: userRole,
      timestamp: new Date(),
      action: 'submitOrder',
    });

    setFeedbackStatus('pending');

    try {
      console.log('Submitting payload:', apiPayload);
      const shipment = JSON.parse(apiPayload);
      const payload = {
        action: "submit",
        agent: { carrier: shipment.carrier || "Unknown" },
        shipment: shipment
      };
      console.log('Wrapped payload:', JSON.stringify(payload, null, 2));
      const res = await fetch('http://localhost:3000/shipment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'http://localhost:5173'
        },
        body: JSON.stringify(payload)
      });
      console.log('Response status:', res.status);
      const result = await res.json();
      console.log('Response data:', result);

      if (res.ok && result.token) {
        setApiResponse({
          status: 'success',
          carrier: result.carrier,
          token: result.token,
          blockchain_tx: result.blockchain_tx,
          timestamp: result.timestamp,
          contract_id: result.contract_id
        });
        setFeedbackStatus('success');
      } else {
        throw new Error(result.message || 'Unknown error');
      }
    } catch (err) {
      console.error('Error:', err);
      setApiResponse({ status: 'error', message: err.message });
      setFeedbackStatus('error');
    }
  };

  return (
    <Container maxWidth={false}>
      <Box className="intake-view cryochrome" sx={{ px: { xs: 1, md: 2 }, py: 5, maxWidth: '100%', width: '100%' }}>
      {/* 🔲 Intake Form */}
      <Box sx={{ p: 2, mb: 4 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          Sender → Transit → Customs → Delivery
        </Typography>
        <IntakeCoreForm
          userLocale={userLocale}
          formData={formData}
          updateField={updateField} // ✅ use correct prop
        />
      </Box>

      {/* ✅ Submission Controls */}
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Button variant="contained" onClick={handleFormSubmit}>
          {t('intake.actions.submitManifest', language)}
        </Button>

        {feedbackStatus && feedbackStatus !== 'idle' && (
          <Box sx={{ mt: 2 }}>
            <CryoFeedback
              status={feedbackStatus}
              emoji={
                feedbackStatus === 'success' ? '✅' :
                feedbackStatus === 'error' ? '⚠️' : '🧊'
              }
              animation={feedbackStatus === 'pending' ? 'spin' : 'pulse'}
            />
          </Box>
        )}
      </Box>

      {/* 🔲 API Payload Panel */}
      <Box sx={{ border: '2px solid aqua', p: 2, mt: 5, mb: 4 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          {t('intake.section.APIInputDetails', language)}
        </Typography>
        <Divider sx={{ mb: 2, borderColor: 'aqua' }} />
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          {t('intake.section.manifestPaste', language)}
        </Typography>

        <Box
          sx={{
            border: '1px solid aqua',
            borderRadius: 2,
            backgroundColor: 'rgba(255,255,255,0.1)',
            padding: '1rem',
            fontFamily: 'monospace',
            color: '#e0f7fa',
            mb: 2
          }}
        >
          <TextareaAutosize
            value={apiPayload}
            onChange={handleManifestPaste}
            minRows={8}
            maxRows={20}
            style={{
              width: '100%',
              resize: 'none',
              overflow: 'hidden',
              fontSize: '0.9rem',
              lineHeight: '1.6',
              border: 'none',
              outline: 'none',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'inherit',
              boxSizing: 'border-box',
              borderRadius: '4px',
              padding: '8px'
            }}
          />
        </Box>

        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={handleFormSubmit}
        >
          {t('intake.actions.submitManifest', language)}
        </Button>

        {apiResponse && (
          <Box sx={{ mt: 3 }}>
            <CryoFeedback
              status={apiResponse.status}
              emoji={
                apiResponse.status === 'pending' ? '⏳' :
                apiResponse.status === 'success' ? '📦' :
                '❌'
              }
              animation={
                apiResponse.status === 'pending' ? 'pulse' :
                apiResponse.status === 'success' ? 'bounce' :
                'shake'
              }
              message={
                apiResponse.status === 'pending' ? (
                  <>⏳ Processing shipment...</>
                ) : apiResponse.status === 'success' ? (
                  <>
                    ✅ Verified Blockchain Token<br />
                    Carrier: <code>{apiResponse.carrier || '—'}</code><br />
                    Token: <code>{apiResponse.token || '—'}</code><br />
                    Blockchain TX: <code>{apiResponse.blockchain_tx || '—'}</code><br />
                    Contract ID: <code>{apiResponse.contract_id || '—'}</code><br />
                    Timestamp: <code>{apiResponse.timestamp || '—'}</code>
                  </>
                ) : (
                  <>
                    ❌ Error<br />
                    <code>{apiResponse.message || 'Unknown error'}</code>
                  </>
                )
              }
            />
          </Box>
        )}
      </Box>

      {/* Response Display Panel */}
      {apiResponse && (
        <Box sx={{ border: '2px solid aqua', p: 2, mt: 5, mb: 4 }}>
          <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
            Submission Response
          </Typography>
          <Box sx={{ backgroundColor: 'rgba(255,255,255,0.1)', p: 2, borderRadius: 1 }}>
            <Typography sx={{ mb: 1 }}><strong>Status:</strong> {apiResponse.status}</Typography>
            <Typography sx={{ mb: 1 }}><strong>Carrier:</strong> {apiResponse.carrier}</Typography>
            <Typography sx={{ mb: 1 }}><strong>Token:</strong> <code>{apiResponse.token}</code></Typography>
            <Typography sx={{ mb: 1 }}><strong>Blockchain TX:</strong> <code>{apiResponse.blockchain_tx}</code></Typography>
            <Typography sx={{ mb: 1 }}><strong>Contract ID:</strong> <code>{apiResponse.contract_id}</code></Typography>
            <Typography sx={{ mb: 1 }}><strong>Timestamp:</strong> <code>{apiResponse.timestamp}</code></Typography>
          </Box>
        </Box>
      )}
    </Box>
    </Container>
  );
};

export default SafeShippingIntakeForm;
