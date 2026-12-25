'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { InputField } from '@/components/ui/InputField';
import { PrivacyBanner } from '@/components/voting/PrivacyBanner';
import { BallotOptionCard, type BallotOption } from '@/components/voting/BallotOptionCard';
import { useApp } from '@/components/providers/AppProviders';
import { COMMON_STRINGS } from '@/lib/i18n';

const DEMO_OPTIONS: BallotOption[] = [
  {
    id: 'opt-1',
    label: 'Farhan Sadik',
    description: 'Focus on lab scheduling & exam archive',
  },
  {
    id: 'opt-2',
    label: 'Tasnim Tabassum',
    description: 'Weekly faculty sync & transparent notices',
  },
  {
    id: 'opt-3',
    label: 'Mehedi Hasan',
    description: 'Study group coordination & project fairs',
  },
];

export default function VotingRoomPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || 'cse-26-cr';
  const router = useRouter();
  const { t } = useApp();

  const [step, setStep] = useState<'gate' | 'ballot'>('gate');
  const [pin, setPin] = useState('');
  const [voterName, setVoterName] = useState('');
  const [humanChecked, setHumanChecked] = useState(true);

  const [selectedId, setSelectedId] = useState<string>('opt-1');
  const [writeIn, setWriteIn] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  const handleEnterRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('ballot');
  };

  const handleSubmitVote = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/v/${slug}/confirm`);
  };

  if (step === 'gate') {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 px-page-margin py-gutter-xl flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto flex flex-col gap-gutter-xl">
            {/* Room Header & Privacy Badge */}
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Badge variant="success" icon="lock">
                  {t(COMMON_STRINGS.strictlyAnonymous.en, COMMON_STRINGS.strictlyAnonymous.bn)}
                </Badge>
                <Badge variant="outline" icon="timer">
                  04h : 18m : 32s
                </Badge>
              </div>

              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                CSE Batch &apos;26 — Class Representative Election
              </h1>

              <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <Icon name="person" className="text-title-sm" />
                <span className="font-body text-body-sm">
                  Created by{' '}
                  <strong className="text-light-on-surface dark:text-dark-on-surface">
                    Nafis Rahman
                  </strong>
                </span>
              </div>
            </section>

            {/* Entry Gate Card */}
            <form
              onSubmit={handleEnterRoom}
              className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg"
            >
              <InputField
                label={t(COMMON_STRINGS.roomAccessPin.en, COMMON_STRINGS.roomAccessPin.bn)}
                leadingIcon="key"
                mono
                inputMode="numeric"
                placeholder="Enter 4–6 digit PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />

              <InputField
                label={t(COMMON_STRINGS.yourFullName.en, COMMON_STRINGS.yourFullName.bn)}
                placeholder="e.g., Tanvir Ahmed"
                helperText="Your name confirms participation only and is never linked to your vote choice."
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
              />

              {/* Anti-Bot Verification Placeholder */}
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={humanChecked}
                    onChange={(e) => setHumanChecked(e.target.checked)}
                    className="w-5 h-5 rounded-sm text-success border-light-outline-variant"
                  />
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    Verify you are human
                  </span>
                </label>
                <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Icon name="verified_user" className="text-title-md text-success" />
                  <span className="font-label text-label-sm">Turnstile</span>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                icon="arrow_forward"
                iconPosition="right"
                fullWidth
              >
                {t(COMMON_STRINGS.enterVotingRoom.en, COMMON_STRINGS.enterVotingRoom.bn)}
              </Button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 px-page-margin py-gutter-xl pb-32">
        <form onSubmit={handleSubmitVote} className="max-w-md mx-auto flex flex-col gap-gutter-lg">
          {/* Poll Header Meta */}
          <section className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Badge variant="success" dot>
                Active
              </Badge>
              <Badge variant="numeric">42 people voted</Badge>
              <Badge variant="outline">04h 18m left</Badge>
            </div>

            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              CSE Batch &apos;26 — Class Representative Election
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Created by Nafis Rahman • Select 1 candidate
            </p>
          </section>

          {/* Privacy Assurance Banner */}
          <PrivacyBanner />

          {/* Ballot Options */}
          <section className="flex flex-col gap-gutter-md" role="radiogroup" aria-label="Candidates">
            {DEMO_OPTIONS.map((option) => (
              <BallotOptionCard
                key={option.id}
                option={option}
                mode="single"
                selected={selectedId === option.id && !writeIn.trim()}
                onSelect={() => {
                  setSelectedId(option.id);
                  setWriteIn('');
                }}
              />
            ))}

            {/* Optional Write-in */}
            <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Other / Write-in (Optional)
              </span>
              <input
                type="text"
                value={writeIn}
                onChange={(e) => setWriteIn(e.target.value)}
                placeholder="Type another candidate name..."
                className="w-full min-h-10 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
              />
            </div>
          </section>

          {/* Optional Anonymous Feedback */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => setFeedbackOpen((o) => !o)}
              className="flex items-center justify-between w-full text-left"
            >
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                Add an anonymous note/reason (optional)
              </span>
              <Icon
                name={feedbackOpen ? 'expand_less' : 'expand_more'}
                className="text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              />
            </button>
            {feedbackOpen && (
              <div className="pt-gutter-xs flex flex-col gap-gutter-xs">
                <textarea
                  rows={2}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Share a reason without revealing your identity..."
                  className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Notes are reviewed by the room creator before appearing publicly.
                </span>
              </div>
            )}
          </section>

          {/* Sticky Bottom CTA */}
          <div className="fixed bottom-0 inset-x-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md">
            <div className="max-w-md mx-auto flex flex-col gap-gutter-sm">
              <div className="flex justify-center">
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Icon
                    name="verified_user"
                    className="text-label-sm text-light-primary dark:text-dark-primary"
                  />
                  <span>Secret Ballot • Locked on submit</span>
                </span>
              </div>
              <Button type="submit" variant="primary" icon="lock" fullWidth>
                {t(COMMON_STRINGS.submitAnonymousVote.en, COMMON_STRINGS.submitAnonymousVote.bn)}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
