'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DeveloperModal } from './DeveloperCard';

interface FooterProps {
  showVerifyLink?: boolean;
  compact?: boolean;
}

export function Footer({ showVerifyLink = false, compact = false }: FooterProps) {
  const [devModalOpen, setDevModalOpen] = useState(false);

  return (
    <>
      <footer
        className={
          compact
            ? 'border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-lg pb-gutter-md flex flex-col gap-gutter-sm'
            : 'border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-xl'
        }
      >
        <div className={compact ? 'flex flex-col gap-gutter-sm' : 'max-w-md mx-auto flex flex-col gap-gutter-md'}>
          <div className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Link href="/#templates" className="hover:text-light-primary dark:hover:text-dark-primary">
              Templates
            </Link>
            <Link href="/#how-it-works" className="hover:text-light-primary dark:hover:text-dark-primary">
              How It Works
            </Link>
            <Link href="/privacy" className="hover:text-light-primary dark:hover:text-dark-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-light-primary dark:hover:text-dark-primary">
              Terms &amp; Conditions
            </Link>
            <a href="#report-abuse" className="hover:text-light-primary dark:hover:text-dark-primary">
              Report Abuse
            </a>
            {showVerifyLink ? (
              <a href="#about-developer" className="text-light-primary dark:text-dark-primary hover:underline">
                About Developer
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setDevModalOpen(true)}
                className="text-light-primary dark:text-dark-primary hover:underline"
              >
                About Developer
              </button>
            )}
          </div>

          {showVerifyLink ? (
            <div className="flex items-center justify-between text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-label text-label-sm">VoteBox Civic Trust</span>
              <Link
                href="/v/cse-26-cr/results"
                className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
              >
                Verify a Receipt
              </Link>
            </div>
          ) : (
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              VoteBox Civic Trust — Secret Ballot Architecture
            </span>
          )}
        </div>
      </footer>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />
    </>
  );
}
