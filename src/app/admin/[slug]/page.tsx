'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Icon } from '@/components/ui/Icon';

interface VoterRow {
  id: string;
  name: string;
  meta: string;
}

export default function CreatorAdminPanelPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'cse-26-cr';

  const [activeTab, setActiveTab] = useState<'voters' | 'comments' | 'settings' | 'security'>(
    'voters'
  );
  const [roomStatus, setRoomStatus] = useState<'open' | 'paused' | 'closed'>('open');
  const [showLiveResults, setShowLiveResults] = useState(true);
  const [extendEndAt, setExtendEndAt] = useState('2026-12-21T20:00');
  const [voters, setVoters] = useState<VoterRow[]>([
    { id: 'v1', name: 'Tanvir Ahmed', meta: 'Verified • 2m ago' },
    { id: 'v2', name: 'Nusrat Jahan', meta: 'Verified • 9m ago' },
  ]);

  const removeVoter = (id: string) => {
    setVoters((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header adminMode />

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-xl">
          {/* Room Title */}
          <section className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                Secret Admin Link Active
              </span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                <Icon name="visibility_off" className="text-label-sm" />
                <span>Private Admin View — Do not share</span>
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              CSE Batch &apos;26 — Class Representative Election
            </h1>
          </section>

          {/* KPI Summary Cards (2x2) */}
          <section className="grid grid-cols-2 gap-gutter-md">
            <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Total Votes
              </span>
              <span className="font-headline text-headline-lg tabular-nums">43</span>
            </article>
            <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Room Status
              </span>
              <span
                className={`inline-flex items-center gap-gutter-xs font-title text-title-md ${
                  roomStatus === 'open'
                    ? 'text-success'
                    : roomStatus === 'paused'
                      ? 'text-warning'
                      : 'text-light-error dark:text-dark-error'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    roomStatus === 'open'
                      ? 'bg-success'
                      : roomStatus === 'paused'
                        ? 'bg-warning'
                        : 'bg-light-error dark:bg-dark-error'
                  }`}
                />
                {roomStatus === 'open' ? 'Open' : roomStatus === 'paused' ? 'Paused' : 'Closed'}
              </span>
            </article>
            <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Time Remaining
              </span>
              <span className="font-mono text-mono-md tabular-nums">04h 17m</span>
            </article>
            <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Blocked Attempts
              </span>
              <span className="font-headline text-headline-lg text-warning tabular-nums">3</span>
            </article>
          </section>

          {/* Quick Action Bar */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setRoomStatus((s) => (s === 'paused' ? 'open' : 'paused'))}
                className="min-h-10 px-gutter-md rounded-md bg-warning-container text-on-warning-container font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="pause_circle" className="text-title-sm" />
                <span>{roomStatus === 'paused' ? 'Resume Voting' : 'Pause Voting'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRoomStatus('closed')}
                className="min-h-10 px-gutter-md rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="stop_circle" className="text-title-sm" />
                <span>End Poll Now</span>
              </button>
              <Link
                href={`/created/${slug}`}
                className="min-h-10 px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="qr_code_2" className="text-title-sm" />
                <span>Share Link / QR</span>
              </Link>
              <Link
                href="/create"
                className="min-h-10 px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="content_copy" className="text-title-sm" />
                <span>Clone Room</span>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                className="min-h-10 px-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="download" className="text-title-sm" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                className="min-h-10 px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
              >
                <Icon name="picture_as_pdf" className="text-title-sm" />
                <span>Export PDF</span>
              </button>
            </div>
          </section>

          {/* Management Tabs */}
          <div
            className="grid grid-cols-4 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
          >
            {[
              { id: 'voters' as const, label: 'Voters' },
              { id: 'comments' as const, label: 'Comments' },
              { id: 'settings' as const, label: 'Settings' },
              { id: 'security' as const, label: 'Security' },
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
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Voter List Moderation */}
          {activeTab === 'voters' && (
            <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {voters.map((voter) => (
                <div key={voter.id} className="p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <div>
                    <p className="font-title text-title-sm">{voter.name}</p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {voter.meta}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVoter(voter.id)}
                    className="px-gutter-sm py-gutter-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* Tab 2: Comment Moderation */}
          {activeTab === 'comments' && (
            <section className="flex flex-col gap-gutter-md">
              <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                <p className="font-body text-body-sm">
                  &quot;Please ensure the CR coordinates exam reschedules fairly.&quot;
                </p>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    className="flex-1 min-h-9 rounded-sm bg-success-container text-on-success-container font-label text-label-sm"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="flex-1 min-h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                  >
                    Hide
                  </button>
                </div>
              </article>
            </section>
          )}

          {/* Tab 3: Settings Quick-Edit */}
          {activeTab === 'settings' && (
            <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm">Show live results publicly</span>
                <input
                  type="checkbox"
                  checked={showLiveResults}
                  onChange={(e) => setShowLiveResults(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm">Extend End Timer</span>
                <input
                  type="datetime-local"
                  value={extendEndAt}
                  onChange={(e) => setExtendEndAt(e.target.value)}
                  className="w-full min-h-10 px-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </label>
            </section>
          )}

          {/* Tab 4: Security Log */}
          {activeTab === 'security' && (
            <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm text-warning">
                  <Icon name="security" className="text-title-md" />
                  <h3 className="font-title text-title-sm">3 duplicate attempts blocked</h3>
                </div>
              </div>
              <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                Counts only — individual vote choices are never accessible to admins.
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Strict Mode (IP + Device Cookie) blocked 3 repeat submissions. Zero private ballot data is ever logged or exposed.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
