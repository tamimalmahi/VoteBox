'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { DeveloperCardContent } from '@/components/layout/DeveloperCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';
import { COMMON_STRINGS } from '@/lib/i18n';

const TEMPLATES = [
  {
    icon: 'school',
    titleEn: 'Class CR Election',
    titleBn: 'ক্লাস সিআর নির্বাচন',
    subtitle: 'Name check + strict lock',
    href: '/create?template=cr-election',
  },
  {
    icon: 'explore',
    titleEn: 'Tour / Hangout Spot',
    titleBn: 'ট্যুর / আড্ডার জায়গা',
    subtitle: 'Multi-choice + comments',
    href: '/create?template=tour-spot',
  },
  {
    icon: 'palette',
    titleEn: 'Jersey / Logo Design',
    titleBn: 'জার্সি / লোগো ডিজাইন',
    subtitle: 'Image options + live tally',
    href: '/create?template=jersey-design',
  },
  {
    icon: 'schedule',
    titleEn: 'Meeting Time Poll',
    titleBn: 'মিটিং সময় নির্ধারণ',
    subtitle: 'Ranked slots + auto close',
    href: '/create?template=meeting-time',
  },
];

const HIGHLIGHTS = [
  {
    icon: 'verified_user',
    title: 'Secret Ballot Architecture',
    desc: 'Voter names and vote choices are stored in separate databases with no link between them—even room creators cannot see how you voted.',
  },
  {
    icon: 'fingerprint',
    title: 'Hybrid Anti-Duplicate Protection',
    desc: 'Combine IP checks, device tokens, and optional PINs to prevent ballot stuffing without requiring accounts.',
  },
  {
    icon: 'qr_code_2',
    title: 'QR & Instant WhatsApp Share',
    desc: 'Every room gets a clean mobile link and downloadable QR code ready for group chats and classrooms.',
  },
  {
    icon: 'bolt',
    title: 'No-Login Quick Vote',
    desc: 'Open from WhatsApp or Messenger, cast your ballot in under 10 seconds, and save your verification receipt.',
  },
];

const COMPARISON_ROWS = [
  { feature: 'Hidden Choices', votebox: 'yes', whatsapp: 'no', basic: 'partial' },
  { feature: 'Optional Public Voter List', votebox: 'yes', whatsapp: 'no', basic: 'no' },
  { feature: 'Same Wi-Fi Friendly', votebox: 'yes', whatsapp: 'yes', basic: 'no' },
  { feature: 'Receipt Verification', votebox: 'yes', whatsapp: 'no', basic: 'no' },
] as const;

const FAQS = [
  {
    q: 'Can the room creator see who I voted for?',
    a: 'No. Under our Secret Ballot Architecture, voter names and vote choices are stored in separate databases with no link between them.',
    defaultOpen: true,
  },
  {
    q: 'Can multiple students vote on the same campus Wi-Fi?',
    a: "Yes. Room creators can choose Soft Mode (Device Cookie) for shared campus or hostel Wi-Fi so each person's phone can vote independently.",
  },
  {
    q: 'Is VoteBox free to use?',
    a: 'Yes, creating rooms, QR codes, and secret-ballot polls is completely free with zero sign-up required.',
  },
  {
    q: 'What happens if I lose my secret Admin Link?',
    a: 'For security, only a hash of your admin token is stored—lost admin links cannot be recovered, so save it immediately after creating a room.',
  },
];

function StatusCell({ status }: { status: 'yes' | 'no' | 'partial' }) {
  if (status === 'yes') {
    return (
      <span className="text-success">
        <Icon name="check_circle" className="text-title-sm" aria-label="Yes" />
      </span>
    );
  }
  if (status === 'no') {
    return (
      <span className="text-light-error dark:text-dark-error">
        <Icon name="cancel" className="text-title-sm" aria-label="No" />
      </span>
    );
  }
  return (
    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <Icon name="remove" className="text-title-sm" aria-label="Partial" />
    </span>
  );
}

export default function LandingHomePage() {
  const { t } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <Header showCreateCta />

      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-section">
          {/* Hero Section */}
          <section className="flex flex-col gap-gutter-lg pt-gutter-sm">
            <div className="inline-flex self-start items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              <Icon name="encrypted" className="text-label-sm" />
              <span>
                {t(COMMON_STRINGS.endToEndSecretBallot.en, COMMON_STRINGS.endToEndSecretBallot.bn)}
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface text-balance">
              {t(COMMON_STRINGS.heroTitle.en, COMMON_STRINGS.heroTitle.bn)}
            </h1>

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {t(COMMON_STRINGS.heroSubtitle.en, COMMON_STRINGS.heroSubtitle.bn)}
            </p>

            <div className="flex flex-col gap-gutter-md pt-gutter-xs">
              <Button href="/create" variant="primary" icon="add_box" fullWidth>
                {t(COMMON_STRINGS.createVotingRoom.en, COMMON_STRINGS.createVotingRoom.bn)}
              </Button>
              <Button href="/v/cse-26-cr" variant="secondary" icon="key" fullWidth>
                {t(COMMON_STRINGS.joinWithCode.en, COMMON_STRINGS.joinWithCode.bn)}
              </Button>
            </div>
          </section>

          {/* How Secret Ballot Works */}
          <section id="how-it-works" className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {t(COMMON_STRINGS.howItWorks.en, COMMON_STRINGS.howItWorks.bn)}
            </h2>
            <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="w-7 h-7 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-mono text-mono-sm flex items-center justify-center tabular-nums">
                  1
                </span>
                <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface text-balance">
                  Create Room
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Set options &amp; privacy rules.
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="w-7 h-7 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-mono text-mono-sm flex items-center justify-center tabular-nums">
                  2
                </span>
                <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface text-balance">
                  Share Link or QR
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Post in WhatsApp or class.
                </p>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container font-mono text-mono-sm flex items-center justify-center tabular-nums">
                  3
                </span>
                <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface text-balance">
                  Separate Private Tally
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Unlinked choices &amp; receipt.
                </p>
              </div>
            </div>
          </section>

          {/* Quick-Start Templates Grid */}
          <section id="templates" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {t(COMMON_STRINGS.quickStartTemplates.en, COMMON_STRINGS.quickStartTemplates.bn)}
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                1-tap setup
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md items-stretch">
              {TEMPLATES.map((tpl) => (
                <Link
                  key={tpl.titleEn}
                  href={tpl.href}
                  className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
                >
                  <span className="w-9 h-9 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center">
                    <Icon name={tpl.icon} className="text-title-md" />
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface text-balance">
                      {t(tpl.titleEn, tpl.titleBn)}
                    </h3>
                    <p className="font-body text-body-sm text-balance text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {tpl.subtitle}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Trust & Feature Highlights */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {t(COMMON_STRINGS.builtForHighTrust.en, COMMON_STRINGS.builtForHighTrust.bn)}
            </h2>

            <div className="grid grid-cols-1 gap-gutter-md">
              {HIGHLIGHTS.map((item) => (
                <article
                  key={item.title}
                  className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex items-start gap-gutter-md"
                >
                  <Icon
                    name={item.icon}
                    className="text-light-primary dark:text-dark-primary mt-0.5"
                  />
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Comparison Mini-Table */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {t(COMMON_STRINGS.howVoteBoxCompares.en, COMMON_STRINGS.howVoteBoxCompares.bn)}
            </h2>
            <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                    <th className="p-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Feature
                    </th>
                    <th className="p-gutter-sm font-label text-label-sm text-light-primary dark:text-dark-primary text-center">
                      VoteBox
                    </th>
                    <th className="p-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                      WhatsApp
                    </th>
                    <th className="p-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                      Basic Polls
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="p-gutter-md text-light-on-surface dark:text-dark-on-surface">
                        {row.feature}
                      </td>
                      <td className="p-gutter-sm text-center">
                        <StatusCell status={row.votebox} />
                      </td>
                      <td className="p-gutter-sm text-center">
                        <StatusCell status={row.whatsapp} />
                      </td>
                      <td className="p-gutter-sm text-center">
                        <StatusCell status={row.basic} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Collapsible FAQ Accordion */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {t(COMMON_STRINGS.faqTitle.en, COMMON_STRINGS.faqTitle.bn)}
            </h2>
            <div className="flex flex-col gap-gutter-sm">
              {FAQS.map((faq) => (
                <details
                  key={faq.q}
                  open={'defaultOpen' in faq ? faq.defaultOpen : false}
                  className="group rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md"
                >
                  <summary className="flex items-center justify-between gap-gutter-sm cursor-pointer list-none font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    <span>{faq.q}</span>
                    <Icon
                      name="expand_more"
                      className="text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant group-open:rotate-180 transition-transform"
                    />
                  </summary>
                  <p className="mt-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* Built By / About the Developer Card */}
          <section id="about-developer" className="flex flex-col gap-gutter-md">
            <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <DeveloperCardContent />
            </div>
          </section>
        </div>
      </main>

      <Footer showVerifyLink />
    </div>
  );
}
