import type { ActivityAction, ContentKind, TaskPriority, UserRole } from '../types';

export const KIND_LABELS: Record<ContentKind, { plural: string; singular: string }> = {
  event: { plural: 'Etkinlikler', singular: 'Etkinlik' },
  task: { plural: 'Görevler', singular: 'Görev' },
  document: { plural: 'Belgeler', singular: 'Belge' },
  note: { plural: 'Notlar', singular: 'Not' },
  info: { plural: 'Bilgiler', singular: 'Bilgi' },
};

export const KIND_ORDER: ContentKind[] = ['event', 'task', 'document', 'note', 'info'];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Düşük',
  medium: 'Orta',
  high: 'Yüksek',
};

export const ACTION_LABELS: Record<ActivityAction, string> = {
  created: 'ekledi',
  updated: 'güncelledi',
  deleted: 'sildi',
  completed: 'tamamladı',
  reopened: 'yeniden açtı',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: 'Sorumlu',
  admin: 'Yönetim',
};
