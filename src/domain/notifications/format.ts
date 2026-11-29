const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Short pt-BR relative time, e.g. "agora", "há 5 min", "há 2 h", "há 3 dias", or a date after a week. */
export const formatRelativeTime = (isoDate: string, now: Date = new Date()): string => {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const seconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (seconds < MINUTE) return 'agora';
  if (seconds < HOUR) return `há ${Math.floor(seconds / MINUTE)} min`;
  if (seconds < DAY) return `há ${Math.floor(seconds / HOUR)} h`;

  const days = Math.floor(seconds / DAY);
  if (days < 7) return days === 1 ? 'ontem' : `há ${days} dias`;

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
};

/** Only app-internal paths are followed, so a stored link can never redirect off-site. */
export const isSafeInternalLink = (link: string | null | undefined): link is string =>
  typeof link === 'string' && link.startsWith('/') && !link.startsWith('//');

export const formatUnreadBadge = (count: number): string => (count > 9 ? '9+' : String(count));
