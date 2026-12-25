import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  'aria-hidden'?: boolean;
  'aria-label'?: string;
}

export function Icon({ name, className = '', 'aria-hidden': ariaHidden = true, 'aria-label': ariaLabel }: IconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
      aria-label={ariaLabel}
    >
      {name}
    </span>
  );
}
