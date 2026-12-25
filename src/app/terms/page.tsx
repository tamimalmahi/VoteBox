import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header backHref="/" title="Terms & Conditions" />
      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-lg">Terms &amp; Acceptable Use</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            VoteBox is provided for fair, transparent group decisions. Creators must not use rooms for harassment, impersonation, or unlawful data collection.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
