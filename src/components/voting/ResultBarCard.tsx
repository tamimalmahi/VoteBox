import React from 'react';

interface ResultBarCardProps {
  label: string;
  percentage: number;
  votes: number;
  isLeader?: boolean;
  tone?: 'primary' | 'secondary' | 'outline';
}

export function ResultBarCard({
  label,
  percentage,
  votes,
  isLeader = false,
  tone = 'secondary',
}: ResultBarCardProps) {
  const barColor =
    tone === 'primary'
      ? 'bg-light-primary dark:bg-dark-primary'
      : tone === 'secondary'
        ? 'bg-light-secondary dark:bg-dark-secondary'
        : 'bg-light-outline dark:bg-dark-outline';

  return (
    <article
      className={`rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm ${
        isLeader
          ? 'border border-light-primary dark:border-dark-primary'
          : 'border border-light-outline-variant dark:border-dark-outline-variant'
      }`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {label}
        </span>
        <span
          className={`font-mono text-mono-md tabular-nums ${
            isLeader
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          {percentage}% ({votes})
        </span>
      </div>
      <div className="w-full h-3 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-surface-enter`}
          style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
        />
      </div>
    </article>
  );
}
