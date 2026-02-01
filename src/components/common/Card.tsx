import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  headerAction,
  footer,
  noPadding = false,
  className = '',
  onClick,
  hoverable = false,
}) => {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      className={`
        bg-white rounded-xl border border-secondary-200 shadow-sm
        ${hoverable || onClick ? 'hover:shadow-md hover:border-secondary-300 transition-shadow cursor-pointer' : ''}
        ${onClick ? 'w-full text-left' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {/* Header */}
      {(title || headerAction) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-100">
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-secondary-900">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-secondary-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {headerAction && (
            <div>{headerAction}</div>
          )}
        </div>
      )}
      
      {/* Content */}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
      
      {/* Footer */}
      {footer && (
        <div className="px-6 py-4 border-t border-secondary-100 bg-secondary-50 rounded-b-xl">
          {footer}
        </div>
      )}
    </Component>
  );
};

export default Card;
