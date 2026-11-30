'use client';

import { ReactNode, useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface DialogShellProps {
  title: string;
  /** Small label above the title, e.g. "Proposta". */
  eyebrow?: ReactNode;
  /** Badges or meta shown next to the eyebrow. */
  meta?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Sticky footer, typically the action bar. */
  footer?: ReactNode;
}

/**
 * Accessible modal frame: labelled dialog, Escape/backdrop to close, focus
 * moved inside on open and restored on close, page scroll locked.
 */
export const DialogShell = ({ title, eyebrow, meta, onClose, children, footer }: DialogShellProps) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  // Parents usually pass inline callbacks; keep the latest without re-running the mount effect.
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Fechar"
        tabIndex={-1}
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[30px] bg-white shadow-[var(--cps-shadow-2)] outline-none sm:rounded-[30px]"
      >
        <header className="flex items-start gap-4 border-b border-[var(--cps-gray-light)] px-6 py-5">
          <div className="min-w-0 flex-1">
            {(eyebrow || meta) && (
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {eyebrow && (
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--cps-gray-text)]">{eyebrow}</span>
                )}
                {meta}
              </div>
            )}
            <h2 id={titleId} className="text-xl font-bold leading-snug text-[var(--cps-blue-base)] sm:text-2xl">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-full p-2 text-[var(--cps-gray-text)] transition-colors hover:bg-[var(--cps-gray-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)]"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

        {footer && (
          <footer className="border-t border-[var(--cps-gray-light)] bg-[var(--cps-silver-base)] px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};
