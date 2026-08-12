'use client';
import React from 'react';
import { InputHTMLAttributes } from 'react';


interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  value?: string | number; 
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  as?: 'input' | 'textarea' | 'select';
  rows?: number;
  options?: Array<{ value: string; label: string }>;
  error?: string;
  hint?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  disabled = false,
  as = 'input',
  rows = 4,
  options = [],
  error,
  hint,
}) => {
  const baseStyles: React.CSSProperties = {
    width: '100%',
    padding: '14px 16px',
    fontSize: '15px',
    fontWeight: '500',
    borderRadius: '12px',
    border: error 
      ? '1px solid rgba(255, 107, 157, 0.5)' 
      : '1px solid rgba(148, 163, 184, 0.15)',
    background: 'rgba(30, 39, 73, 0.4)',
    backdropFilter: 'blur(10px)',
    color: '#F8FAFC',
    outline: 'none',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fontFamily: 'inherit',
  };

  const focusStyles = {
    borderColor: 'rgba(0, 217, 255, 0.5)',
    background: 'rgba(30, 39, 73, 0.6)',
    boxShadow: '0 0 0 4px rgba(0, 217, 255, 0.1)',
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    Object.assign(e.currentTarget.style, focusStyles);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = error 
      ? 'rgba(255, 107, 157, 0.5)' 
      : 'rgba(148, 163, 184, 0.15)';
    e.currentTarget.style.background = 'rgba(30, 39, 73, 0.4)';
    e.currentTarget.style.boxShadow = 'none';
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      {label && (
        <label
          style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '600',
            color: '#F8FAFC',
            letterSpacing: '0.01em',
          }}
        >
          {label}
          {required && (
            <span style={{ color: '#FF6B9D', marginLeft: '4px' }}>*</span>
          )}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={rows}
          style={{
            ...baseStyles,
            resize: 'vertical',
            minHeight: '120px',
            lineHeight: '1.6',
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      ) : as === 'select' ? (
        <select
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          style={{
            ...baseStyles,
            cursor: 'pointer',
            appearance: 'none',
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%2300D9FF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 16px center',
            paddingRight: '44px',
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <option value="" disabled style={{ background: '#1E2749', color: '#94A3B8' }}>
            Select {label?.toLowerCase() || 'option'}...
          </option>
          {options.map((option) => (
            <option 
              key={option.value} 
              value={option.value}
              style={{ 
                background: '#1E2749', 
                color: '#F8FAFC',
                padding: '10px',
              }}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          style={baseStyles}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      )}

      {hint && !error && (
        <p
          style={{
            marginTop: '6px',
            fontSize: '13px',
            color: '#64748B',
            fontWeight: '500',
          }}
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          style={{
            marginTop: '6px',
            fontSize: '13px',
            color: '#FF6B9D',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M8 4V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="8" cy="11" r="1" fill="currentColor" />
          </svg>
          {error}
        </p>
      )}

      <style jsx>{`
        input::placeholder,
        textarea::placeholder {
          color: #64748B;
          opacity: 1;
        }

        input:disabled,
        textarea:disabled,
        select:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        input[type='date']::-webkit-calendar-picker-indicator,
        input[type='time']::-webkit-calendar-picker-indicator {
          filter: invert(1);
          cursor: pointer;
        }

        select option {
          padding: 10px;
        }
      `}</style>
    </div>
  );
};

export default Input;