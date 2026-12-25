import React from 'react';
import { Icon } from './Icon';

interface BadgeProps {
  variant?: 'success' | 'numeric' | 'warning' | 'outline';
  icon?: string;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'numeric',
  icon,
  dot = false,
  children,
  className = '',
}: BadgeProps) {
  const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
    success: 'bg-success-container text-on-success-container',
    numeric:
      'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface tabular-nums',
    warning: 'bg-warning-container text-on-warning-container',
    outline:
      'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm tabular-nums',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${variantClasses[variant]} ${className}`}
    >
      {dot && <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />}
      {icon && <Icon name={icon} className="text-label-sm" />}
      <span>{children}</span>
    </span>
  );
}
