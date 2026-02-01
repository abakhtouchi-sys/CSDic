import React from 'react';
import { Search, FileQuestion, Database } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: 'search' | 'file' | 'database' | React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'file',
  action,
  className = '',
}) => {
  const icons = {
    search: <Search className="w-12 h-12 text-secondary-300" />,
    file: <FileQuestion className="w-12 h-12 text-secondary-300" />,
    database: <Database className="w-12 h-12 text-secondary-300" />,
  };

  const iconElement = typeof icon === 'string' ? icons[icon as keyof typeof icons] : icon;

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="mb-4">
        {iconElement}
      </div>
      <h3 className="text-lg font-medium text-secondary-900 mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-secondary-500 max-w-sm mb-4">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
