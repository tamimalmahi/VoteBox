'use client';

import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Icon } from '@/components/ui/Icon';

interface ShareQrCardProps {
  shareUrl: string;
  pin?: string;
  title: string;
}

export function ShareQrCard({ shareUrl, pin, title }: ShareQrCardProps) {
  const [copied, setCopied] = useState(false);
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadQr = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = 'votebox-room-qr.png';
    a.click();
  };

  return (
    <article className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
      <header className="flex items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-title text-title-md">Public Share Link</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Send this link or QR to voters
          </p>
        </div>
        {pin && (
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high font-mono text-mono-sm tabular-nums">
            PIN: {pin}
          </span>
        )}
      </header>

      {/* URL + Copy */}
      <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <span className="flex-1 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface truncate pl-gutter-xs">
          {shareUrl}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-gutter-xs min-h-9 px-gutter-md rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change"
        >
          <Icon name={copied ? 'check' : 'content_copy'} className="text-label-lg" />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* QR Code Container */}
      <div className="flex flex-col items-center gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
        <div
          ref={qrWrapperRef}
          className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
        >
          <QRCodeCanvas value={shareUrl} size={136} bgColor="#FFFFFF" fgColor="#1A1B23" />
        </div>
        <button
          type="button"
          onClick={handleDownloadQr}
          className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
        >
          <Icon name="download" className="text-title-md" />
          <span>Download QR (PNG)</span>
        </button>
      </div>

      {/* WhatsApp / Messenger Link Preview Card */}
      <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs border-l-4 border-l-light-primary dark:border-l-dark-primary">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          WhatsApp / Messenger Link Preview
        </span>
        <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
          {title}
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          Secret Ballot Architecture — cast your anonymous vote in seconds.{pin ? ` PIN: ${pin}` : ''}
        </p>
        <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
          votebox.app
        </span>
      </div>

      {/* Quick Share Buttons */}
      <div className="grid grid-cols-3 gap-gutter-sm">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${title} — ${shareUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-10 px-gutter-sm rounded-md bg-success-container text-on-success-container font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
        >
          <Icon name="chat" className="text-title-sm" />
          <span>WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-10 px-gutter-sm rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
        >
          <Icon name="forum" className="text-title-sm" />
          <span>Messenger</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-10 px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs"
        >
          <Icon name="share" className="text-title-sm" />
          <span>More</span>
        </button>
      </div>
    </article>
  );
}
