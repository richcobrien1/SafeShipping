// frontend/src/components/intake/IntakeCoreForm.jsx

import React from 'react';
import {
  Grid,
  TextField,
  Select,
  MenuItem,
  Typography,
  Box,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { t } from '../../locales/index';
import { useAuth } from '../../auth/AuthContext';

const IntakeCoreForm = ({ formData, updateField }) => {
  const { language } = useAuth();
  const tr = (key) => t(key, language);

  const transportOptions = t('intake.transportOptions', language, { returnObjects: true }) || {};
  const carrierOptions = t('intake.carrierOptions', language, { returnObjects: true }) || {};

  return (
    <Box>
      {/* Sender & Dispatch Phase */}
      <Box sx={{ border: '2px solid aqua', p: 2, mb: 5 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          {tr('intake.section.senderDetails')}
        </Typography>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.sender')} placeholder={tr('intake.placeholder.sender')} variant="outlined" fullWidth value={formData.sender || ''} onChange={(e) => updateField('sender', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '350px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.contents')} placeholder={tr('intake.placeholder.contents')} variant="outlined" fullWidth value={formData.contents || ''} onChange={(e) => updateField('contents', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.fragility')} placeholder={tr('intake.placeholder.fragility')} variant="outlined" fullWidth value={formData.fragility || ''} onChange={(e) => updateField('fragility', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.originPostal')} placeholder={tr('intake.placeholder.originPostal')} variant="outlined" fullWidth value={formData.origin || ''} onChange={(e) => updateField('origin', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.departureLocation')} placeholder={tr('intake.placeholder.departureLocation')} variant="outlined" fullWidth value={formData.departure_location || ''} onChange={(e) => updateField('departure_location', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.departure')} placeholder={tr('intake.placeholder.departure')} variant="outlined" fullWidth value={formData.departure_time || ''} onChange={(e) => updateField('departure_time', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label={tr('intake.label.statusDispatch')} placeholder={tr('intake.placeholder.statusDispatch')} variant="outlined" fullWidth value={formData.status_dispatch || ''} onChange={(e) => updateField('status_dispatch', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label={tr('intake.label.contractHash')} placeholder={tr('intake.placeholder.contractHash')} variant="outlined" fullWidth value={formData.contract_hash || ''} onChange={(e) => updateField('contract_hash', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
        </Grid>
      </Box>

      {/* Transit Phase */}
      <Box sx={{ border: '2px solid aqua', p: 2, mb: 5 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          {tr('intake.section.transitDetails')}
        </Typography>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={12} md={6}>
            <Select
              value={formData.transportMode || ''}
              onChange={(e) => updateField('transportMode', e.target.value)}
              variant="outlined"
              fullWidth
              displayEmpty
              sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }}
            >
              <MenuItem value="" disabled>{tr('intake.placeholder.transportMode')}</MenuItem>
              {Object.entries(transportOptions).map(([key, label]) => (
                <MenuItem key={key} value={key}>{label}</MenuItem>
              ))}
            </Select>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <Select
              value={formData.carrier || ''}
              onChange={(e) => updateField('carrier', e.target.value)}
              variant="outlined"
              fullWidth
              displayEmpty
              sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }}
            >
              <MenuItem value="" disabled>{tr('intake.placeholder.carrier')}</MenuItem>
              {Object.entries(carrierOptions).map(([key, label]) => (
                <MenuItem key={key} value={key}>{label}</MenuItem>
              ))}
            </Select>
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.weight')} placeholder={tr('intake.placeholder.weight')} variant="outlined" fullWidth value={formData.weight || ''} onChange={(e) => updateField('weight', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.priority')} placeholder={tr('intake.placeholder.priority')} variant="outlined" fullWidth value={formData.priority || ''} onChange={(e) => updateField('priority', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel label={tr('intake.label.insurance')} control={<Checkbox checked={formData.insurance || false} onChange={(e) => updateField('insurance', e.target.checked)} />} sx={{ mt: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label={tr('intake.label.statusTransit')} placeholder={tr('intake.placeholder.statusTransit')} variant="outlined" fullWidth value={formData.status_transit || ''} onChange={(e) => updateField('status_transit', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
        </Grid>
      </Box>

      {/* Customs Phase */}
      <Box sx={{ border: '2px solid aqua', p: 2, mb: 5 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          {tr('intake.section.customsDetails')}
        </Typography>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField label={tr('intake.label.customsStatus')} placeholder={tr('intake.placeholder.customsStatus')} variant="outlined" fullWidth value={formData.customs_clearance || ''} onChange={(e) => updateField('customs_clearance', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
        </Grid>
      </Box>

      {/* Delivery Phase */}
      <Box sx={{ border: '2px solid aqua', p: 2 }}>
        <Typography variant="subtitle2" color="aqua" sx={{ mb: 2 }}>
          {tr('intake.section.deliveryDetails')}
        </Typography>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.receiver')} placeholder={tr('intake.placeholder.receiver')} variant="outlined" fullWidth value={formData.receiver || ''} onChange={(e) => updateField('receiver', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '350px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.destinationPostal')} placeholder={tr('intake.placeholder.destinationPostal')} variant="outlined" fullWidth value={formData.destination || ''} onChange={(e) => updateField('destination', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.arrivalLocation')} placeholder={tr('intake.placeholder.arrivalLocation')} variant="outlined" fullWidth value={formData.arrival_location || ''} onChange={(e) => updateField('arrival_location', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2, minWidth: '400px' }} />
          </Grid>
          <Grid item xs={12} sm={12} md={6}>
            <TextField label={tr('intake.label.arrival')} placeholder={tr('intake.placeholder.arrival')} variant="outlined" fullWidth value={formData.arrival_time || ''} onChange={(e) => updateField('arrival_time', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label={tr('intake.label.statusDelivery')} placeholder={tr('intake.placeholder.statusDelivery')} variant="outlined" fullWidth value={formData.status_delivery || ''} onChange={(e) => updateField('status_delivery', e.target.value)} sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1, mb: 2 }} />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default IntakeCoreForm;
