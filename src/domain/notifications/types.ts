export const NOTIFICATION_TYPES = [
  'PROPOSAL_SUBMITTED',
  'PROPOSAL_STATUS_CHANGED',
  'PROPOSAL_CONVERTED_TO_PROJECT',
  'GENERAL',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  proposalId?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationsPage {
  items: AppNotification[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}
