'use client';

import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { PrivacyBanner } from '@/components/voting/PrivacyBanner';
import { ResultBarCard } from '@/components/voting/ResultBarCard';

const RESULTS_DATA = [
  { label: 'Farhan Sadik', percentage: 51, votes: 22, isLeader: true, tone: 'primary' as const },
  {
    label: 'Tasnim Tabassum',
    percentage: 35,
    votes: 15,
    isLeader: false,
    tone: 'secondary' as const,
  },
  { label: 'Mehedi Hasan', percentage: 14, votes: 6, isLeader: false, tone: 'outline' as const },
];

const VOTERS_ALPHABETICAL = [
  'Maliha Chowdhury',
  'Nusrat Jahan',
  'Rafiul Islam',
  'Tanvir Ahmed',
];

const FEEDBACK_ITEMS = [
  'We really need organized lab notes and earlier exam routine updates this semester.',
  'Thank you for setting up a fair secret ballot!',
];

export default function ResultsAndWhoVotedPage() {
  const [activeTab, setActiveTab] = useState<'results' | 'voters' | 'feedback'>('results');
  const [receiptInput, setReceiptInput] = useState('#VB-9F4A-2026');
  const [verifiedCode, setVerifiedCode] = useState('#VB-9F4A-2026');

  const handleVerify = () => {
    setVerifiedCode(receiptInput.trim() || '#VB-9F4A-2026');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-xl">
          {/* Poll Header */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Badge variant="success" dot>
                Live Results
              </Badge>
              <Badge variant="numeric">43 votes</Badge>
              <Badge variant="outline">04h 17m left</Badge>
            </div>

            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              CSE Batch &apos;26 — Class Representative Election
            </h1>
            <p className="font-body text-body-sm text-balance text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Created by Nafis Rahman • Individual choices are never shown
            </p>
          </section>

          {/* Tabbed Navigation */}
          <div
            className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
          >
            {[
              { id: 'results' as const, label: 'Results' },
              { id: 'voters' as const, label: 'Who Voted (43)' },
              { id: 'feedback' as const, label: 'Feedback (3)' },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-9 rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                    selected
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-none'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Results */}
          {activeTab === 'results' && (
            <section className="flex flex-col gap-gutter-md">
              {RESULTS_DATA.map((item) => (
                <ResultBarCard key={item.label} {...item} />
              ))}
            </section>
          )}

          {/* Tab 2: Who Voted */}
          {activeTab === 'voters' && (
            <section className="flex flex-col gap-gutter-md">
              <PrivacyBanner
                icon="shield_lock"
                messageEn="Names are listed separately and alphabetically so they cannot be matched to vote submission order."
                messageBn="ভোটের ক্রমের সাথে যেন মিলানো না যায় সেজন্য নামগুলো আলাদাভাবে বর্ণানুক্রমিকভাবে দেখানো হয়েছে।"
              />

              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {VOTERS_ALPHABETICAL.map((name) => (
                  <div key={name} className="p-gutter-md flex items-center justify-between">
                    <span className="font-title text-title-sm">{name}</span>
                    <span className="font-label text-label-sm text-success">Verified</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tab 3: Anonymous Feedback */}
          {activeTab === 'feedback' && (
            <section className="flex flex-col gap-gutter-md">
              {FEEDBACK_ITEMS.map((text) => (
                <article
                  key={text}
                  className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-xs"
                >
                  <p className="font-body text-body-md">&quot;{text}&quot;</p>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Anonymous Voter • Approved
                  </span>
                </article>
              ))}
            </section>
          )}

          {/* Verify Receipt Box */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-sm">Verify Your Receipt</h2>
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={receiptInput}
                onChange={(e) => setReceiptInput(e.target.value)}
                placeholder="#VB-XXXX-2026"
                className="flex-1 min-h-10 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm tabular-nums"
              />
              <button
                type="button"
                onClick={handleVerify}
                className="min-h-10 px-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
              >
                Verify
              </button>
            </div>
            <p className="font-body text-body-sm text-success flex items-center gap-gutter-xs">
              <Icon name="check_circle" className="text-title-sm" />
              <span>Confirmed: {verifiedCode} is included in the encrypted tally.</span>
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
