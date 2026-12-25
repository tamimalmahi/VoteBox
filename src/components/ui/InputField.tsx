import React from 'react';
import { Icon } from './Icon';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  leadingIcon?: string;
  mono?: boolean;
}

export function InputField({
  label,
  helperText,
  leadingIcon,
  mono = false,
  className = '',
  ...props
}: InputFieldProps) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
        {label}
      </span>
      <div className="relative flex items-center">
        {leadingIcon && (
          <Icon
            name={leadingIcon}
            className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
          />
        )}
        <input
          className={`w-full min-h-12 ${leadingIcon ? 'pl-10' : 'px-gutter-md'} pr-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant ${
            mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'
          } placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary outline-none ${className}`}
          {...props}
        />
      </div>
      {helperText && (
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          {helperText}
        </span>
      )}
    </label>
  );
}
