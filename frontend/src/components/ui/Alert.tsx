'use client';
import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useAlert } from '../contexts/AlertContext';

const AlertContainer: React.FC = () => {
  const { alerts, removeAlert } = useAlert();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle size={20} />;
      case 'error': return <AlertCircle size={20} />;
      case 'warning': return <AlertTriangle size={20} />;
      case 'info': return <Info size={20} />;
      default: return <Info size={20} />;
    }
  };

  const getVariantClass = (type: string) => {
    switch (type) {
      case 'success': return 'alert-success';
      case 'error': return 'alert-danger';
      case 'warning': return 'alert-warning';
      case 'info': return 'alert-info';
      default: return 'alert-primary';
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '420px',
    }}>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`alert ${getVariantClass(alert.type)} d-flex align-items-center mb-0`}
          role="alert"
          style={{
            animation: 'slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            paddingRight: '3rem',
          }}
        >
          <div className="fs-20 me-2">
            {getIcon(alert.type)}
          </div>
          <div className="lh-1 flex-grow-1">
            {alert.message}
          </div>
          <button
            onClick={() => removeAlert(alert.id)}
            type="button"
            className="btn-close position-absolute top-50 end-0 translate-middle-y me-2"
            aria-label="Close"
            style={{ fontSize: '0.75rem' }}
          />
        </div>
      ))}

      <style jsx global>{`
        @keyframes slideInRight {
          from {
            transform: translateX(120%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          div[style*="position: fixed"][style*="right: 24px"] {
            right: 12px !important;
            left: 12px !important;
            max-width: calc(100% - 24px) !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AlertContainer;