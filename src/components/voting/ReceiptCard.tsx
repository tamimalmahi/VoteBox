'use client';

import React, { useState } from 'react';
import { Icon } from '@/components/ui/Icon';

interface ReceiptCardProps {
  receiptCode: string;
}

export function ReceiptCard({ receiptCode }: ReceiptCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptCode);
    } catch {
      // Clipboard fallback ignored in restricted contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md">Verification Receipt Code</h2>
        <Icon name="receipt_long" className="text-success" />
      </header>

      <div className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
          {receiptCode}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-md rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change"
        >
          <Icon name={copied ? 'check' : 'content_copy'} className="text-label-lg" />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
        Keep this code to verify your ballot is included in the tally without revealing your choice.
      </p>
    </article>
  );
}
