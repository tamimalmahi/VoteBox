'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { ShareQrCard } from '@/components/voting/ShareQrCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';
import { COMMON_STRINGS } from '@/lib/i18n';

export default function RoomCreatedPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'cse-26-cr';
  const { t } = useApp();

  const [savedAdmin, setSavedAdmin] = useState(false);

  const shareUrl = `https://votebox.app/v/${slug}`;
  const adminUrl = `https://votebox.app/admin/${slug}?token=vb-9x4k-m2`;

  const handleSaveAdmin = async () => {
    try {
      await navigator.clipboard.writeText(adminUrl);
    } catch {
      // ignore clipboard errors
    }
    setSavedAdmin(true);
    setTimeout(() => setSavedAdmin(false), 1500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-xl">
          {/* Success Status */}
          <section className="flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <Icon name="check_circle" className="text-headline-md" />
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {t(COMMON_STRINGS.votingRoomIsLive.en, COMMON_STRINGS.votingRoomIsLive.bn)}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              CSE Batch &apos;26 — Class Representative Election
            </p>
          </section>

          {/* Public Share Card */}
          <ShareQrCard
            shareUrl={shareUrl}
            pin="2604"
            title="CSE Batch '26 — Class Representative Election"
          />

          {/* Secret Admin Access Card */}
          <article className="rounded-lg bg-warning-container text-on-warning-container p-gutter-lg flex flex-col gap-gutter-md border border-warning">
            <div className="flex items-start gap-gutter-sm">
              <Icon name="admin_panel_settings" className="text-title-md mt-0.5" />
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">Secret Admin Control Link</h2>
                <p className="font-body text-body-sm text-pretty">
                  Save this private link now. For security, only a hash is stored—lost admin links cannot be recovered.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-lowest text-light-on-surface border border-warning">
              <span className="flex-1 font-mono text-mono-sm truncate pl-gutter-xs">
                {adminUrl}
              </span>
              <button
                type="button"
                onClick={handleSaveAdmin}
                className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-md rounded-sm bg-warning text-on-warning font-label text-label-sm"
              >
                <Icon name={savedAdmin ? 'check' : 'content_copy'} className="text-label-lg" />
                <span>{savedAdmin ? 'Copied' : 'Save'}</span>
              </button>
            </div>
          </article>

          {/* Next Actions */}
          <div className="grid grid-cols-2 gap-gutter-md">
            <Button href={`/admin/${slug}`} variant="secondary" fullWidth>
              Admin Panel
            </Button>
            <Button href={`/v/${slug}`} variant="primary" fullWidth>
              Preview Ballot
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
