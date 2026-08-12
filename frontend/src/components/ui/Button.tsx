'use client';
import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  fullWidth = false,
  icon,
  loading = false,
  className = '',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          background: 'linear-gradient(135deg, #00D9FF 0%, #5F72FF 100%)',
          color: 'white',
          border: '1px solid rgba(0, 217, 255, 0.3)',
          boxShadow: '0 4px 16px rgba(0, 217, 255, 0.3)',
          hoverShadow: '0 8px 24px rgba(0, 217, 255, 0.5)',
          hoverTransform: 'translateY(-2px)',
        };
      case 'secondary':
        return {
          background: 'rgba(30, 39, 73, 0.6)',
          backdropFilter: 'blur(10px)',
          color: '#F8FAFC',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          boxShadow: 'none',
          hoverShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
          hoverTransform: 'translateY(-1px)',
          hoverBorder: '1px solid rgba(0, 217, 255, 0.3)',
        };
      case 'success':
        return {
          background: 'linear-gradient(135deg, #6BCF7F 0%, #00D9FF 100%)',
          color: 'white',
          border: '1px solid rgba(107, 207, 127, 0.3)',
          boxShadow: '0 4px 16px rgba(107, 207, 127, 0.3)',
          hoverShadow: '0 8px 24px rgba(107, 207, 127, 0.5)',
          hoverTransform: 'translateY(-2px)',
        };
      case 'danger':
        return {
          background: 'linear-gradient(135deg, #FF6B9D 0%, #FF3D71 100%)',
          color: 'white',
          border: '1px solid rgba(255, 107, 157, 0.3)',
          boxShadow: '0 4px 16px rgba(255, 107, 157, 0.3)',
          hoverShadow: '0 8px 24px rgba(255, 107, 157, 0.5)',
          hoverTransform: 'translateY(-2px)',
        };
      case 'outline':
        return {
          background: 'transparent',
          color: '#00D9FF',
          border: '1px solid rgba(0, 217, 255, 0.5)',
          boxShadow: 'none',
          hoverShadow: '0 4px 16px rgba(0, 217, 255, 0.2)',
          hoverTransform: 'translateY(-1px)',
          hoverBackground: 'rgba(0, 217, 255, 0.1)',
        };
      case 'ghost':
        return {
          background: 'transparent',
          color: '#94A3B8',
          border: '1px solid transparent',
          boxShadow: 'none',
          hoverShadow: 'none',
          hoverTransform: 'none',
          hoverBackground: 'rgba(148, 163, 184, 0.1)',
          hoverColor: '#F8FAFC',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { padding: '10px 18px', fontSize: '14px', borderRadius: '10px' };
      case 'md':
        return { padding: '14px 24px', fontSize: '15px', borderRadius: '12px' };
      case 'lg':
        return { padding: '16px 32px', fontSize: '16px', borderRadius: '14px' };
      default:
        return {};
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: icon ? '10px' : '0',
    fontWeight: '700',
    letterSpacing: '0.01em',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    width: fullWidth ? '100%' : 'auto',
    border: variantStyles.border,
    outline: 'none',
    position: 'relative',
    overflow: 'hidden',
    background: variantStyles.background,
    color: variantStyles.color,
    boxShadow: variantStyles.boxShadow,
    backdropFilter: variantStyles.backdropFilter,
    ...sizeStyles,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={baseStyles}
      className={className}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = variantStyles.hoverTransform || 'translateY(-2px)';
          e.currentTarget.style.boxShadow = variantStyles.hoverShadow || variantStyles.boxShadow || '';
          if (variantStyles.hoverBorder) {
            e.currentTarget.style.border = variantStyles.hoverBorder;
          }
          if (variantStyles.hoverBackground) {
            e.currentTarget.style.background = variantStyles.hoverBackground;
          }
          if (variantStyles.hoverColor) {
            e.currentTarget.style.color = variantStyles.hoverColor;
          }
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = variantStyles.boxShadow || 'none';
          if (variantStyles.border) {
            e.currentTarget.style.border = variantStyles.border;
          }
          if (variantStyles.background) {
            e.currentTarget.style.background = variantStyles.background;
          }
          if (variantStyles.color) {
            e.currentTarget.style.color = variantStyles.color;
          }
        }
      }}
    >
      {loading ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            animation: 'spin 0.8s linear infinite',
          }}
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      ) : (
        icon && (
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </span>
        )
      )}
      <span>{children}</span>

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </button>
  );
};

export default Button;