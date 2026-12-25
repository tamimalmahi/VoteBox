import React from 'react';
import Link from 'next/link';
import { Icon } from './Icon';

type ButtonVariant = 'primary' | 'secondary' | 'icon' | 'warning' | 'danger' | 'ghost';

interface BaseProps {
  variant?: ButtonVariant;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type ButtonAsButton = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type ButtonAsLink = BaseProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  'aria-label'?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'min-h-12 px-gutter-xl py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90',
  secondary:
    'min-h-12 px-gutter-xl py-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high',
  icon: 'w-9 h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high',
  warning: 'min-h-10 px-gutter-md rounded-md bg-warning-container text-on-warning-container font-label text-label-sm',
  danger:
    'min-h-10 px-gutter-md rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm',
  ghost:
    'min-h-10 px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm',
};

export function Button({
  variant = 'primary',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-gutter-sm transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const widthClass = fullWidth ? 'w-full' : '';
  const combined = `${base} ${VARIANT_CLASSES[variant]} ${widthClass} ${className}`;

  const content = (
    <>
      {icon && iconPosition === 'left' && <Icon name={icon} className="text-title-md" />}
      {children && <span>{children}</span>}
      {icon && iconPosition === 'right' && <Icon name={icon} className="text-title-md" />}
    </>
  );

  if ('href' in rest && rest.href) {
    const { href, ...linkProps } = rest;
    return (
      <Link href={href} className={combined} {...linkProps}>
        {content}
      </Link>
    );
  }

  const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? 'button'} className={combined} {...buttonProps}>
      {content}
    </button>
  );
}
