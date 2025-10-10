// frontend/src/components/intake/IntakeForm.jsx
// IntakeForm — User-facing intake form for shipment entry
// Now with persistent debug HUD for live state visibility

import React, { useContext, useState } from 'react';
import {
  Box,
  Typography,
  Divider,
  Button,
  TextField
} from '@mui/material';
import { UserContext } from '../../context/UserProvider';
import { useAuth } from '../../auth/AuthContext';
import { t } from '../../locales/index';
import TabWrapper from './TabWrapper';
import IntakeFields from './IntakeFields';
import CryoFeedback from './CryoFeedback';
import LocalizedDropdown from './LocalizedDropdown';
import { logUserAction } from '../../utils/audit/AuditTrailLogger';
import { getOptionsByRegion } from '../../utils/intake/RegionCarrierUtils';

console.log('>>> IntakeForm.jsx loaded by bundler');

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const IntakeForm = ({ role }) => {
  console.log('>>> IntakeForm component rendered');

  const { userLocale, userRegion } = useContext(UserContext);
  const { language } = useAuth();

  const [feedbackStatus, setFeedbackStatus] = useState('idle');
  const [formData, setFormData] = useState({});
  const [apiPayload, setApiPayload] = useState('');
  const [apiResponse, setApiResponse] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [uiStep, setUiStep] = useState('idle');
  const [clickCount, setClickCount] = useState(0);

  const carrierOptions = getOptionsByRegion(userRegion)?.carriers || [];

  const handleSubmit = async (payloadSource) => {
    // PROOF OF LIFE — change the entire viewport background 
    document.body.style.backgroundColor = 'hotpink';

    setClickCount(prev => prev + 1);
    setUiStep(`clicked (${payloadSource})`);
    setFeedbackStatus('pending');
    setApiResponse({ status: 'pending' });
    setRawResponse({ status: 'debug', message: `handleSubmit started from ${payloadSource}` });

    try {
      let payload;
      if (payloadSource === 'form') {
        payload = formData;
      } else {
        payload = typeof apiPayload === 'string' ? JSON.parse(apiPayload) : apiPayload;
      }

      setUiStep('payload ready');
      setRawResponse({ status: 'debug', message: 'Payload prepared', payload });

      const res = await fetch(`${API_BASE_URL}/shipment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': crypto.randomUUID(),
          'X-Request-ID': crypto.randomUUID()
        },
        body: JSON.stringify(payload)
      });

      setUiStep(`fetch returned ${res.status}`);
      const data = await res.json();
      setRawResponse(data);

      if (data.status === 'success') {
        setApiResponse({
          status: 'success',
          carrier: data.carrier || payload.carrier,
          token: data.token,
          timestamp: data.timestamp
        });
        setFeedbackStatus('success');
        setUiStep('success');

        try {
          await logUserAction({
            source: 'IntakeForm',
            role,
            timestamp: new Date(),
            action: `Submitted shipment ${data.token || '(no token)'}`,
            carrier: payload.carrier,
            origin: payload.origin,
            destination: payload.destination,
            contents: payload.contents,
            status: 'pending'
          });
        } catch (logErr) {
          console.error('[IntakeForm] logUserAction failed:', logErr);
        }
      } else {
        setApiResponse({ status: 'error', message: data.message || 'Unknown error' });
        setFeedbackStatus('error');
        setUiStep('error');
      }
    } catch (err) {
      setRawResponse({ status: 'error', message: err.message || 'Invalid JSON' });
      setApiResponse({ status: 'error', message: err.message || 'Invalid JSON' });
      setFeedbackStatus('error');
      setUiStep('exception');
    }
  };

  return (
    <Box className="intake-view cryochrome" sx={{ px: 4, py: 5 }}>
      {/* 🖥 Persistent Debug HUD */}
      <Box sx={{
        mb: 3, p: 2, backgroundColor: '#111', color: '#0f0',
        fontFamily: 'monospace', border: '1px solid #0f0', borderRadius: 2
      }}>
        <Typography variant="subtitle2">DEBUG HUD</Typography>
        <div>clickCount: {clickCount}</div>
        <div>uiStep: {uiStep}</div>
        <div>feedbackStatus: {feedbackStatus}</div>
        <div>Last Payload:
          <pre style={{ whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(formData || apiPayload, null, 2)}
          </pre>
        </div>
        <div>Last Raw Response:
          <pre style={{ whiteSpace: 'pre-wrap' }}>
            {rawResponse ? JSON.stringify(rawResponse, null, 2) : '—'}
          </pre>
        </div>
      </Box>

      <TabWrapper defaultTab="Full Entry">
        <Divider sx={{ mt: 4, mb: 2, borderColor: 'aqua' }} />

        {/* Full Entry Tab */}
        <div label={t('intake.panel.title', language)}>
          <IntakeFields
            role={role}
            userLocale={userLocale}
            formData={formData}
            setFormData={setFormData}
            region={userRegion}
          />

          <LocalizedDropdown
            label="carrier"
            options={carrierOptions}
            locale={userLocale}
            value={formData.carrier}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, carrier: e.target.value }))
            }
          />

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Button
              variant="contained"
              onClick={() => handleSubmit('form')}
            >
              {t('intake.actions.submitOrder', language)}
            </Button>
            <Box sx={{ mt: 2 }}>
              <CryoFeedback
                status={feedbackStatus}
                emoji={
                  feedbackStatus === 'pending' ? '⏳' :
                  feedbackStatus === 'success' ? '✅' :
                  feedbackStatus === 'error' ? '⚠️' : '🧊'
                }
                animation={
                  feedbackStatus === 'pending' ? 'pulse' :
                  feedbackStatus === 'success' ? 'bounce' : 'shake'
                }
                message={
                  feedbackStatus === 'pending'
                    ? <>⏳ We're on it Dr. Brown!</>
                    : feedbackStatus === 'success'
                      ? <>✅ {t('intake.response.success', language)} – [
                          {apiResponse?.carrier || '—'}, {apiResponse?.token || '—'}, {apiResponse?.timestamp || '—'}]
                        </>
                      : feedbackStatus === 'error'
                        ? <>❌ {t('intake.response.error', language)}<br />
                            <code>{apiResponse?.message || 'Unknown error'}</code>
                          </>
                        : null
                }
              />
            </Box>
          </Box>
        </div>

        <Divider sx={{ mt: 4, mb: 2, borderColor: 'aqua' }} />

        {/* API Payload Tab */}
        <div label="API Payload">
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {t('intake.section.manifestPaste', language)}
          </Typography>
          <TextField
            label={t('intake.field.rawManifest', language)}
            placeholder={t('intake.placeholder.apiPayload', language)}
            multiline
            rows={6}
            variant="filled"
            fullWidth
            value={apiPayload}
            onChange={(e) => setApiPayload(e.target.value)}
            InputProps={{ disableUnderline: true }}
            sx={{
              backgroundColor: 'rgba(255,255,255,0.04)',
              borderRadius: 2,
              fontFamily: 'monospace',
            }}
          />

          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => handleSubmit('api')}
          >
            {t('intake.actions.submitViaApi', language)}
          </Button>
        </div>

        {/* Quick Submit Tab */}
        <div label="Quick Submit">
          <Button
            variant="text"
            onClick={() => handleSubmit('quick')}
          >
            Quick Submit
          </Button>
        </div>
      </TabWrapper>
    </Box>
  );
};

export default IntakeForm;
