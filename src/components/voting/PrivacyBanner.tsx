'use client';

import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';

interface PrivacyBannerProps {
  messageEn?: string;
  messageBn?: string;
  icon?: string;
}

export function PrivacyBanner({
  messageEn = 'Your identity is never linked to your choice.',
  messageBn = 'আপনার পরিচয় কখনোই আপনার পছন্দের সাথে যুক্ত করা হয় না।',
  icon = 'lock',
}: PrivacyBannerProps) {
  const { t } = useApp();

  return (
    <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
      <Icon name={icon} className="text-title-md text-success shrink-0" />
      <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface text-pretty">
        {t(messageEn, messageBn)}
      </p>
    </div>
  );
}
