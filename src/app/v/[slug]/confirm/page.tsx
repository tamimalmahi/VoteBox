'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { ReceiptCard } from '@/components/voting/ReceiptCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';
import { COMMON_STRINGS } from '@/lib/i18n';

export default function PostVoteConfirmationPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'cse-26-cr';
  const { t } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-xl">
          {/* Confirmation Hero */}
          <section className="flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <Icon name="verified" className="text-headline-lg" />
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {t(COMMON_STRINGS.voteCounted.en, COMMON_STRINGS.voteCounted.bn)}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your identity was recorded in participation logs only and cannot be traced to your ballot.
            </p>
          </section>

          {/* Voter Verification Receipt Card */}
          <ReceiptCard receiptCode="#VB-9F4A-2026" />

          {/* Shareable "I Voted!" Card Preview */}
          <article className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm">
                <Icon name="how_to_vote" className="text-label-sm text-success" />
                <span>I Voted!</span>
              </span>
              <span className="font-mono text-mono-sm opacity-90">VoteBox</span>
            </div>

            <h3 className="font-headline text-headline-md text-balance">
              CSE Batch &apos;26 — Class Representative Election
            </h3>

            <p className="font-body text-body-sm opacity-90">
              My vote is encrypted &amp; verified. Make your voice count too.
            </p>

            <button
              type="button"
              className="mt-gutter-xs w-full min-h-10 rounded-md bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs"
            >
              <Icon name="share" className="text-title-md" />
              <span>Share / Download Card</span>
            </button>
          </article>

          {/* Quick Navigation Buttons */}
          <div className="grid grid-cols-2 gap-gutter-md">
            <Button href={`/v/${slug}/results`} variant="primary" icon="bar_chart" fullWidth>
              {t(COMMON_STRINGS.liveResults.en, COMMON_STRINGS.liveResults.bn)}
            </Button>
            <Button
              href={`/v/${slug}/results?tab=voters`}
              variant="secondary"
              icon="group"
              fullWidth
            >
              {t(COMMON_STRINGS.whoVoted.en, COMMON_STRINGS.whoVoted.bn)}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
