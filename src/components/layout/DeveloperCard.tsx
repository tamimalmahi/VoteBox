import React from 'react';
import { Icon } from '@/components/ui/Icon';

export function DeveloperCardContent() {
  return (
    <>
      <div className="flex items-start justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <div className="w-11 h-11 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-headline text-title-md flex items-center justify-center shrink-0">
            TM
          </div>
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Built By
            </span>
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Tamim Al Mahi
            </h2>
          </div>
        </div>
        <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
          VoteBox v1.0 Beta
        </span>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
          Software Engineering Student &amp; Full-Stack Developer
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          Building fast, fair, and privacy-respecting tools for university communities, teams, and everyday group decisions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
        <a
          href="#about-developer"
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
        >
          <Icon name="language" className="text-label-lg" />
          <span>Portfolio</span>
        </a>
        <a
          href="#about-developer"
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
        >
          <Icon name="code" className="text-label-lg" />
          <span>GitHub</span>
        </a>
        <a
          href="#about-developer"
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
        >
          <Icon name="work" className="text-label-lg" />
          <span>LinkedIn</span>
        </a>
        <a
          href="mailto:tamim@votebox.app"
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
        >
          <Icon name="mail" className="text-label-lg" />
          <span>Email</span>
        </a>
      </div>
    </>
  );
}

interface DeveloperModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeveloperModal({ open, onClose }: DeveloperModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/50 dark:bg-dark-surface-container-lowest/70 flex items-end sm:items-center justify-center p-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label="About Developer"
    >
      <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <div className="w-11 h-11 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-headline text-title-md flex items-center justify-center shrink-0">
              TM
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Built By
              </span>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Tamim Al Mahi
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <Icon name="close" className="text-title-sm" />
          </button>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
              Software Engineering Student &amp; Full-Stack Developer
            </p>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              VoteBox v1.0 Beta
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Building fast, fair, and privacy-respecting tools for university communities, teams, and everyday group decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
          <a
            href="#portfolio"
            className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
          >
            Portfolio
          </a>
          <a
            href="#github"
            className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
          >
            GitHub
          </a>
          <a
            href="#linkedin"
            className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
          >
            LinkedIn
          </a>
          <a
            href="mailto:tamim@votebox.app"
            className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
          >
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
