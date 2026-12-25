'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';

export interface BallotOption {
  id: string;
  label: string;
  description?: string;
}

interface BallotOptionCardProps {
  option: BallotOption;
  selected: boolean;
  mode: 'single' | 'multiple' | 'ranked';
  rank?: number;
  onSelect: () => void;
}

export function BallotOptionCard({
  option,
  selected,
  mode,
  rank,
  onSelect,
}: BallotOptionCardProps) {
  return (
    <div
      role={mode === 'single' ? 'radio' : 'checkbox'}
      aria-checked={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer transition-colors duration-state-change ${
        selected
          ? 'bg-light-secondary-container dark:bg-dark-secondary-container border-2 border-light-primary dark:border-dark-primary'
          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
      }`}
    >
      <div className="flex flex-col gap-gutter-xs">
        <h2
          className={`font-title text-title-md ${
            selected
              ? 'text-light-on-secondary-container dark:text-dark-on-secondary-container'
              : 'text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          {option.label}
        </h2>
        {option.description && (
          <p
            className={`font-body text-body-sm ${
              selected
                ? 'text-light-on-secondary-container dark:text-dark-on-secondary-container opacity-90'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {option.description}
          </p>
        )}
      </div>

      {mode === 'single' && (
        <span
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
            selected
              ? 'border-light-primary dark:border-dark-primary'
              : 'border-light-outline dark:border-dark-outline'
          }`}
        >
          {selected && (
            <span className="w-3 h-3 rounded-full bg-light-primary dark:bg-dark-primary" />
          )}
        </span>
      )}

      {mode === 'multiple' && (
        <span
          className={`w-6 h-6 rounded-sm border-2 flex items-center justify-center shrink-0 ${
            selected
              ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'border-light-outline dark:border-dark-outline'
          }`}
        >
          {selected && <Icon name="check" className="text-title-sm" />}
        </span>
      )}

      {mode === 'ranked' && (
        <span
          className={`w-7 h-7 rounded-full font-mono text-mono-sm tabular-nums flex items-center justify-center shrink-0 ${
            selected
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {selected && rank ? `#${rank}` : '–'}
        </span>
      )}
    </div>
  );
}
