'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';
import { COMMON_STRINGS } from '@/lib/i18n';

interface DraftOption {
  id: string;
  label: string;
  description: string;
}

export default function CreateVotingRoomPage() {
  const router = useRouter();
  const { t } = useApp();

  const [title, setTitle] = useState("CSE Batch '26 — Class Representative Election");
  const [description, setDescription] = useState(
    'Select one candidate to represent Section A for Spring 2026.'
  );
  const [showCreator, setShowCreator] = useState(true);
  const [creatorName, setCreatorName] = useState('Nafis Rahman');
  const [votingMode, setVotingMode] = useState<'single' | 'multi' | 'ranked'>('single');
  const [maxChoices, setMaxChoices] = useState(2);

  const [options, setOptions] = useState<DraftOption[]>([
    { id: '1', label: 'Farhan Sadik', description: 'Focus on lab scheduling & exam archive' },
    { id: '2', label: 'Tasnim Tabassum', description: 'Weekly faculty sync & transparent notices' },
  ]);
  const [allowOther, setAllowOther] = useState(false);

  const [duplicateMode, setDuplicateMode] = useState<'strict' | 'soft'>('strict');
  const [requireName, setRequireName] = useState(true);
  const [voterListVis, setVoterListVis] = useState<'public' | 'voters_only' | 'hidden'>('public');
  const [requirePin, setRequirePin] = useState(true);
  const [pin, setPin] = useState('2604');
  const [lockOnSubmit, setLockOnSubmit] = useState(true);
  const [enableTurnstile, setEnableTurnstile] = useState(true);

  const [showLiveResults, setShowLiveResults] = useState(true);
  const [startsAt, setStartsAt] = useState('2026-12-21T09:00');
  const [endsAt, setEndsAt] = useState('2026-12-21T18:00');
  const [allowComments, setAllowComments] = useState(true);
  const [showLiveCount, setShowLiveCount] = useState(true);

  const addOption = () => {
    setOptions((prev) => [
      ...prev,
      { id: String(Date.now()), label: '', description: '' },
    ]);
  };

  const updateOption = (id: string, field: 'label' | 'description', value: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, [field]: value } : opt)));
  };

  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((opt) => opt.id !== id));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/created/cse-26-cr');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        backHref="/"
        title={t(COMMON_STRINGS.createVotingRoom.en, COMMON_STRINGS.createVotingRoom.bn)}
      />

      <main className="flex-1 px-page-margin py-gutter-xl pb-28">
        <form onSubmit={handlePublish} className="max-w-md mx-auto flex flex-col gap-gutter-xl">
          {/* 1. Room Details */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Room Details
              </h2>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                Required
              </span>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Poll Title
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-12 px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Description (Optional)
              </span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary outline-none"
              />
            </label>

            <div className="flex flex-col gap-gutter-md pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Show my name publicly as creator
                </span>
                <input
                  type="checkbox"
                  checked={showCreator}
                  onChange={(e) => setShowCreator(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant dark:border-dark-outline-variant focus:ring-light-primary"
                />
              </label>
              {showCreator && (
                <input
                  type="text"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  placeholder="Creator Name"
                  className="w-full min-h-10 px-gutter-md py-gutter-xs rounded-md bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
                />
              )}
            </div>
          </section>

          {/* 2. Voting Mode Selector */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Voting Mode
            </h2>

            <div className="grid grid-cols-3 gap-gutter-sm">
              {[
                { id: 'single' as const, icon: 'radio_button_checked', label: 'Single Choice' },
                { id: 'multi' as const, icon: 'check_box', label: 'Multiple' },
                { id: 'ranked' as const, icon: 'format_list_numbered', label: 'Ranked' },
              ].map((m) => {
                const active = votingMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setVotingMode(m.id)}
                    className={`p-gutter-md rounded-md flex flex-col items-center gap-gutter-xs text-center transition-colors duration-state-change ${
                      active
                        ? 'border-2 border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <Icon name={m.icon} className="text-title-md" />
                    <span className="font-label text-label-sm">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {votingMode === 'multi' && (
              <div className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Max selectable options
                </span>
                <input
                  type="number"
                  value={maxChoices}
                  min={2}
                  max={10}
                  onChange={(e) => setMaxChoices(Number(e.target.value))}
                  className="w-20 min-h-10 px-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md text-center tabular-nums"
                />
              </div>
            )}
          </section>

          {/* 3. Options Builder */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Ballot Options
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {options.length} options
              </span>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {options.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <Icon
                      name="drag_indicator"
                      className="text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-grab"
                    />
                    <input
                      type="text"
                      value={opt.label}
                      placeholder={`Option ${idx + 1}`}
                      onChange={(e) => updateOption(opt.id, 'label', e.target.value)}
                      className="flex-1 min-h-10 px-gutter-sm rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-title text-title-sm"
                    />
                    <button
                      type="button"
                      aria-label="Upload option image"
                      className="w-9 h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      <Icon name="image" className="text-title-md" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeOption(opt.id)}
                      aria-label="Delete option"
                      disabled={options.length <= 2}
                      className="w-9 h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-error dark:text-dark-error disabled:opacity-40"
                    >
                      <Icon name="delete" className="text-title-md" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={opt.description}
                    onChange={(e) => updateOption(opt.id, 'description', e.target.value)}
                    placeholder="Short description (optional)"
                    className="w-full px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={addOption}
                className="w-full min-h-10 rounded-md border border-dashed border-light-outline dark:border-dark-outline text-light-primary dark:text-dark-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
              >
                <Icon name="add" className="text-title-md" />
                <span>Add Option</span>
              </button>
            </div>

            <label className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
              <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                Allow &quot;Other&quot; / Write-in option
              </span>
              <input
                type="checkbox"
                checked={allowOther}
                onChange={(e) => setAllowOther(e.target.checked)}
                className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant dark:border-dark-outline-variant"
              />
            </label>
          </section>

          {/* 4. Privacy & Security Rules */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <Icon name="shield_lock" className="text-light-primary dark:text-dark-primary" />
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Privacy &amp; Security Rules
              </h2>
            </div>

            {/* Duplicate Protection */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Duplicate Vote Protection
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setDuplicateMode('strict')}
                  className={`p-gutter-md rounded-md text-left transition-colors duration-state-change ${
                    duplicateMode === 'strict'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container'
                  }`}
                >
                  <p className="font-title text-title-sm">Strict Mode</p>
                  <p className="font-body text-body-sm opacity-90">IP + Device</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateMode('soft')}
                  className={`p-gutter-md rounded-md text-left transition-colors duration-state-change ${
                    duplicateMode === 'soft'
                      ? 'border-2 border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container'
                  }`}
                >
                  <p className="font-title text-title-sm">Soft Mode</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Device Cookie
                  </p>
                </button>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Strict Mode (IP + Device) blocks repeat votes per network. Soft Mode (Best for Campus / Same Wi-Fi) allows multiple voters on shared Wi-Fi.
              </p>
            </div>

            {/* Voter Name Requirement */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Require voter name to enter room
                </span>
                <input
                  type="checkbox"
                  checked={requireName}
                  onChange={(e) => setRequireName(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
                />
              </label>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Names confirm participation only — never linked to choices.
              </p>
            </div>

            {/* Public Voter List Visibility */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Public Voter List Visibility
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs">
                {[
                  { id: 'public' as const, label: 'Everyone' },
                  { id: 'voters_only' as const, label: 'Voters Only' },
                  { id: 'hidden' as const, label: 'Hidden' },
                ].map((vis) => (
                  <button
                    key={vis.id}
                    type="button"
                    onClick={() => setVoterListVis(vis.id)}
                    className={`flex items-center justify-center p-gutter-sm rounded-md font-label text-label-sm cursor-pointer transition-colors duration-state-change ${
                      voterListVis === vis.id
                        ? 'border border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {vis.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Room PIN */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Require Room Access PIN
                </span>
                <input
                  type="checkbox"
                  checked={requirePin}
                  onChange={(e) => setRequirePin(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
                />
              </label>
              {requirePin && (
                <input
                  type="text"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  inputMode="numeric"
                  placeholder="4–6 digit PIN"
                  className="w-full min-h-10 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md tabular-nums"
                />
              )}
            </div>

            {/* Vote Editing & Bot Protection */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Lock vote on submit (no changes)
                </span>
                <input
                  type="checkbox"
                  checked={lockOnSubmit}
                  onChange={(e) => setLockOnSubmit(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
                />
              </label>
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Enable Bot / Turnstile protection
                </span>
                <input
                  type="checkbox"
                  checked={enableTurnstile}
                  onChange={(e) => setEnableTurnstile(e.target.checked)}
                  className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
                />
              </label>
            </div>
          </section>

          {/* 5. Results & Schedule Settings */}
          <section className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Results &amp; Schedule
            </h2>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowLiveResults(true)}
                className={`p-gutter-md rounded-md font-label text-label-sm text-left cursor-pointer ${
                  showLiveResults
                    ? 'border-2 border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                Show live results
              </button>
              <button
                type="button"
                onClick={() => setShowLiveResults(false)}
                className={`p-gutter-md rounded-md font-label text-label-sm text-left cursor-pointer ${
                  !showLiveResults
                    ? 'border-2 border-light-primary dark:border-dark-primary bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                Hide until voting ends
              </button>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Auto Start
                </span>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full min-h-10 px-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Auto Close
                </span>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="w-full min-h-10 px-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
                />
              </label>
            </div>

            <label className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
              <span className="font-body text-body-sm">Allow anonymous comment / reason</span>
              <input
                type="checkbox"
                checked={allowComments}
                onChange={(e) => setAllowComments(e.target.checked)}
                className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
              />
            </label>
            <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
              <span className="font-body text-body-sm">Show live total vote counter</span>
              <input
                type="checkbox"
                checked={showLiveCount}
                onChange={(e) => setShowLiveCount(e.target.checked)}
                className="w-5 h-5 rounded-sm text-light-primary dark:text-dark-primary border-light-outline-variant"
              />
            </label>
          </section>

          <Footer compact />

          {/* Sticky Bottom CTA */}
          <div className="fixed bottom-0 inset-x-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md">
            <div className="max-w-md mx-auto flex flex-col gap-gutter-xs">
              <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center text-pretty">
                By publishing this room, you agree to the Terms &amp; Conditions and Acceptable Use Policy.
              </p>
              <Button type="submit" variant="primary" icon="rocket_launch" fullWidth>
                {t(COMMON_STRINGS.publishVotingRoom.en, COMMON_STRINGS.publishVotingRoom.bn)}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
