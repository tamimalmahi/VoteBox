'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { useApp } from '@/components/providers/AppProviders';

interface HeaderProps {
  backHref?: string;
  title?: string;
  adminMode?: boolean;
  showCreateCta?: boolean;
}

export function Header({
  backHref,
  title,
  adminMode = false,
  showCreateCta = false,
}: HeaderProps) {
  const { theme, toggleTheme, lang, toggleLang, t } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md">
      <div className="max-w-md mx-auto flex items-center justify-between gap-gutter-sm">
        {backHref ? (
          <div className="flex items-center gap-gutter-sm">
            <Link
              href={backHref}
              aria-label="Back to Home"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
            >
              <Icon name="arrow_back" className="text-title-md" />
            </Link>
            <h1 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {title}
            </h1>
          </div>
        ) : adminMode ? (
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <Icon name="admin_panel_settings" className="text-title-md" />
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {t('Admin Control', 'অ্যাডমিন কন্ট্রোল')}
            </span>
          </div>
        ) : (
          <Link href="/" className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <Icon name="how_to_vote" className="text-title-md" />
            </span>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              VoteBox
            </span>
          </Link>
        )}

        <div className="flex items-center gap-gutter-xs">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language"
            className="inline-flex items-center gap-gutter-xs h-9 px-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
          >
            <span
              className={
                lang === 'en'
                  ? 'font-title text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }
            >
              EN
            </span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">|</span>
            <span
              className={
                lang === 'bn'
                  ? 'font-title text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }
            >
              বাংলা
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
          >
            <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} className="text-title-md" />
          </button>

          {/* Compact Header CTA */}
          {showCreateCta && (
            <Link
              href="/create"
              className="inline-flex items-center justify-center h-9 px-gutter-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-colors duration-state-change"
            >
              <span>{t('Create Room', 'রুম তৈরি')}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
