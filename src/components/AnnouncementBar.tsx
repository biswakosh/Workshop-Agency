import React, { useState } from 'react';
import { X, ChevronRight, MessageSquare } from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementBarProps {
  announcements: Announcement[];
  isVrdesk?: boolean;
  onActionClick: () => void;
  onNavigatePage?: (route: string) => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({
  announcements,
  isVrdesk = false,
  onActionClick,
  onNavigatePage
}) => {
  const activeItems = announcements.filter(a => a.active);
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);

  if (dismissed || activeItems.length === 0) return null;

  const current = activeItems[index % activeItems.length];

  if (isVrdesk) {
    return (
      <div
        style={{ backgroundColor: current.bgColor || '#0B1B36', color: current.textColor || '#F8FAFC' }}
        className="text-xs py-2 px-4 border-b border-white/10 transition-colors"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (onNavigatePage ? onNavigatePage('/book-consultation') : onActionClick())}
            className="flex items-center gap-2 min-w-0 text-left hover:text-blue-200 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="truncate font-medium">
              {current.content || 'Need help growing your business? Book a free discovery call.'}
            </span>
          </button>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-3 text-[11px] font-medium text-slate-300">
              <button
                type="button"
                onClick={() => onNavigatePage?.('/insights')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Blog
              </button>
              <span className="opacity-30">|</span>
              <button
                type="button"
                onClick={() => onNavigatePage?.('/faq')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                FAQ
              </button>
              <span className="opacity-30">|</span>
              <button
                type="button"
                onClick={() => onNavigatePage?.('/contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-slate-300 pl-2 border-l border-white/15">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="hover:text-white transition-colors p-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="hover:text-white transition-colors p-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="hover:text-white transition-colors p-0.5"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: current.bgColor || '#0F172A', color: current.textColor || '#F8FAFC' }}
      className="text-xs py-2 px-4 border-b border-black/10 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-semibold tracking-tight whitespace-nowrap shrink-0">
            {current.title}
          </span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <p className="truncate opacity-90">{current.content}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activeItems.length > 1 && (
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % activeItems.length)}
              className="opacity-75 hover:opacity-100 underline underline-offset-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
            >
              Next ({(index % activeItems.length) + 1}/{activeItems.length})
            </button>
          )}
          <button
            type="button"
            onClick={onActionClick}
            className="hidden sm:inline-flex items-center gap-1 font-semibold underline underline-offset-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
          >
            <span>Book Audit</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="p-1 rounded hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
