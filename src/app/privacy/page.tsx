import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header backHref="/" title="Privacy Policy" />
      <main className="flex-1 px-page-margin py-gutter-xl">
        <div className="max-w-md mx-auto flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-lg">Secret Ballot Privacy Policy</h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            VoteBox enforces strict separation between voter participation logs (Registry DB) and anonymous ballot choices (Secret Ballot DB). No voter name, IP hash, or device token is ever stored alongside a vote choice.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
