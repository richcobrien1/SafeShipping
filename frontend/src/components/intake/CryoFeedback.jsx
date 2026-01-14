import React from 'react';
import { t } from '../../locales/index';
import { useAuth } from '../../auth/AuthContext';

const CryoFeedback = ({ status, emoji, animation }) => {
  const { language } = useAuth();

  // Hide component entirely if idle or no status
  if (!status || status === 'idle') return null;

  let messageKey;
  switch (status) {
    case 'pending':
      messageKey = 'cryo.feedback.pending'; // add this key to your locales
      break;
    case 'success':
      messageKey = 'cryo.feedback.success';
      break;
    case 'error':
      messageKey = 'cryo.feedback.error';
      break;
    default:
      messageKey = ''; // no message for unknown states
  }

  return (
    <div className={`cryo-feedback ${status}`}>
      <span className={`emoji ${animation}`}>{emoji}</span>
      {messageKey && (
        <span className="feedback-text">
          {t(messageKey, language)}
        </span>
      )}
    </div>
  );
};

export default CryoFeedback;
