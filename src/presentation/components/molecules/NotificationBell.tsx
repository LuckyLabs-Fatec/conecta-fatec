'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, ClipboardCheck, FileText, Rocket, type LucideIcon } from 'lucide-react';
import { formatRelativeTime, formatUnreadBadge, isSafeInternalLink } from '@/domain/notifications/format';
import type { AppNotification, NotificationType } from '@/domain/notifications/types';
import { useNotifications } from '@/presentation/hooks/useNotifications';

const TYPE_ICONS: Record<NotificationType, LucideIcon> = {
  PROPOSAL_SUBMITTED: FileText,
  PROPOSAL_STATUS_CHANGED: ClipboardCheck,
  PROPOSAL_CONVERTED_TO_PROJECT: Rocket,
  GENERAL: Bell,
};

interface NotificationBellProps {
  enabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const NotificationBell = ({ enabled, isOpen, onToggle, onClose }: NotificationBellProps) => {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
    markingAll,
  } = useNotifications({ enabled, listEnabled: isOpen });

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelect = (notification: AppNotification) => {
    if (!notification.readAt) {
      markAsRead(notification.id);
    }

    if (isSafeInternalLink(notification.link)) {
      onClose();
      router.push(notification.link);
    }
  };

  const buttonLabel = unreadCount > 0
    ? `Notificações, ${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}`
    : 'Notificações';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="cps-main-menu-user relative px-3"
        aria-expanded={isOpen}
        aria-controls="header-notifications-panel"
        aria-haspopup="true"
        aria-label={buttonLabel}
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute right-1 top-3 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold leading-none text-[var(--cps-red-base)]"
            aria-hidden="true"
          >
            {formatUnreadBadge(unreadCount)}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id="header-notifications-panel"
          role="region"
          aria-label="Notificações"
          className="fixed inset-x-4 top-16 z-50 overflow-hidden rounded-lg border border-[var(--cps-gray-light)] bg-white text-[var(--cps-gray-text)] shadow-[var(--cps-shadow-1)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--cps-gray-light)] px-4 py-3">
            <p className="font-medium text-[var(--cps-blue-base)]">Notificações</p>
            {notifications.some((item) => !item.readAt) && (
              <button
                type="button"
                onClick={markAllAsRead}
                disabled={markingAll}
                className="flex items-center gap-1 text-sm text-[var(--cps-blue-base)] hover:underline disabled:opacity-60"
              >
                <CheckCheck size={14} aria-hidden="true" />
                Marcar todas como lidas
              </button>
            )}
          </div>

          <div className="max-h-[min(28rem,calc(100vh-8rem))] overflow-y-auto">
            {loading ? (
              <p className="px-4 py-6 text-center text-sm">Carregando...</p>
            ) : error ? (
              <div className="px-4 py-6 text-center text-sm">
                <p className="text-[var(--cps-feedback-cancelled)]">Não foi possível carregar as notificações.</p>
                <button type="button" onClick={refetch} className="mt-2 text-[var(--cps-blue-base)] hover:underline">
                  Tentar novamente
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm">
                <Bell size={24} className="text-[var(--cps-gray-light)]" aria-hidden="true" />
                <p>Você não tem notificações.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--cps-gray-light)]">
                {notifications.map((notification) => {
                  const Icon = TYPE_ICONS[notification.type] ?? Bell;
                  const isUnread = !notification.readAt;

                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(notification)}
                        className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--cps-gray-hover)] ${isUnread ? 'bg-[var(--cps-silver-base)]' : ''}`}
                      >
                        <Icon size={18} className="mt-0.5 shrink-0 text-[var(--cps-blue-base)]" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm ${isUnread ? 'font-semibold text-[var(--cps-blue-base)]' : 'font-medium'}`}>
                            {notification.title || 'Notificação'}
                          </span>
                          <span className="mt-0.5 line-clamp-3 block whitespace-pre-line text-sm">
                            {notification.message}
                          </span>
                          <span className="mt-1 block text-xs opacity-80">
                            {formatRelativeTime(notification.createdAt)}
                          </span>
                        </span>
                        {isUnread && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--cps-red-base)]">
                            <span className="sr-only">Não lida</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
