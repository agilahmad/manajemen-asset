import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  padding?: string;
  hover?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const Card: React.FC<CardProps> = ({ 
  children, 
  title, 
  subtitle, 
  padding = '24px', 
  hover = false,
  className = '',
  style = {}
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      style={{
        backgroundColor: 'var(--color-card)',
        borderRadius: 'var(--radius-card)',
        border: '1px solid var(--color-border)',
        boxShadow: isHovered && hover ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        padding: padding,
        transition: 'all 0.2s',
        ...style,
      }}
      onMouseEnter={() => hover && setIsHovered(true)}
      onMouseLeave={() => hover && setIsHovered(false)}
      className={className}
    >
      {(title || subtitle) && (
        <div style={{ marginBottom: '20px' }}>
          {title && (
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--color-text-primary)', marginBottom: '4px' }}>
              {title}
            </h3>
          )}
          {subtitle && (
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;