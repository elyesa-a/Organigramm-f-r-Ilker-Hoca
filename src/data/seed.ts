import { addDays, todayISO } from '../lib/dates';
import { SNAPSHOT_VERSION } from '../services/repository';
import type {
  ActivityEntry,
  ContentItem,
  DataSnapshot,
  DocumentItem,
  EventItem,
  InfoItem,
  NoteItem,
  TaskItem,
  User,
} from '../types';

export const DEFAULT_USERS: User[] = [
  { id: 'ilker', name: 'İlker Hocam', title: 'Genel Sorumlu', role: 'owner', initials: 'İH' },
  { id: 'yonetim', name: 'Yönetim Sorumlusu', title: 'İdari Asistan', role: 'admin', initials: 'YS' },
];

/**
 * Beispieldaten, relativ zum heutigen Datum, damit Startseite und Kalender
 * sofort aussagekräftig sind. Alles kann in der Oberfläche bearbeitet oder
 * unter „Yönetim“ gelöscht werden.
 */
export function buildSeed(): DataSnapshot {
  const t = todayISO();
  const now = new Date();
  const ts = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60_000).toISOString();
  let n = 0;
  const meta = (areaId: string, minutesAgo = 600, by = 'ilker') => ({
    id: `seed_${++n}`,
    areaId,
    createdAt: ts(minutesAgo),
    updatedAt: ts(minutesAgo),
    createdBy: by,
    updatedBy: by,
  });

  const ev = (areaId: string, dayOffset: number, title: string, extra: Partial<EventItem> = {}): EventItem => ({
    ...meta(areaId),
    kind: 'event',
    title,
    date: addDays(t, dayOffset),
    ...extra,
  });
  const task = (areaId: string, title: string, extra: Partial<TaskItem> = {}): TaskItem => ({
    ...meta(areaId),
    kind: 'task',
    title,
    priority: 'medium',
    status: 'open',
    ...extra,
  });
  const doc = (areaId: string, title: string, extra: Partial<DocumentItem> = {}): DocumentItem => ({
    ...meta(areaId),
    kind: 'document',
    title,
    ...extra,
  });
  const note = (areaId: string, body: string, extra: Partial<NoteItem> = {}): NoteItem => ({
    ...meta(areaId),
    kind: 'note',
    body,
    ...extra,
  });
  const info = (areaId: string, label: string, value: string): InfoItem => ({
    ...meta(areaId, 2000),
    kind: 'info',
    label,
    value,
  });

  const items: ContentItem[] = [
    // — Etkinlikler —
    ev('hicret-sohbet-cuma', 0, 'Cuma Sohbeti', { startTime: '19:30', endTime: '20:30', location: 'Ana salon' }),
    ev('edulern-din-hafizlik', 0, 'Hafızlık dersi – haftalık tekrar', { startTime: '16:00', endTime: '17:30', location: 'Sınıf 2' }),
    ev('hicret-erkek', 1, 'Erkek Yönetimi toplantısı', { startTime: '20:00', location: 'Toplantı odası' }),
    ev('hicret-sohbet-cumartesi', 1, 'Cumartesi Akşamı Sohbeti', { startTime: '20:30', location: 'Ana salon' }),
    ev('edulern-lernmeister-etut', 2, 'Etüt – veli bilgilendirme', { startTime: '17:00', location: 'EduLern' }),
    ev('hicret-ozel-nikah', 3, 'İmam Nikâhı', { startTime: '14:00', location: 'Cami' }),
    ev('hicret-genclik-erkek', 4, 'Gençlik buluşması', { startTime: '18:30', location: 'Gençlik odası' }),
    ev('hicret-kadin', 5, 'Kadın Yönetimi istişare', { startTime: '10:30' }),
    ev('edulern-din-arapca', 6, 'Arapça kursu – yeni dönem başlangıcı', { startTime: '18:00' }),
    ev('hicret-program-kermes', 9, 'Kermes hazırlık toplantısı', { startTime: '19:00', location: 'Toplantı odası' }),
    ev('hicret-dini-mubarek', 12, 'Mübarek gece programı', { startTime: '20:00', location: 'Ana salon' }),
    ev('edulern-din-kres', 15, 'Kreş – veli günü', { startTime: '15:00' }),
    ev('hicret-dis', 18, 'Belediye ile görüşme', { startTime: '11:00', location: 'Belediye' }),
    ev('hicret-program-yaz', 40, 'Yaz Şenliği', { location: 'Cami bahçesi' }),

    // — Görevler —
    task('hicret-bina', 'Isıtma sistemi bakımı için teklif al', { priority: 'high', dueDate: addDays(t, 2), assignee: 'Bina Sorumlusu' }),
    task('hicret-program-kermes', 'Kermes için stant listesini hazırla', { dueDate: addDays(t, 7) }),
    task('hicret-sosyalmedya', 'Haftalık program duyurusunu paylaş', { dueDate: addDays(t, 1), priority: 'medium' }),
    task('hicret-kampanya', 'Kampanya bağış durumunu raporla', { dueDate: addDays(t, 5), priority: 'high' }),
    task('edulern-din-hazirlik', 'Yeni öğrenci kayıtlarını kontrol et', { dueDate: addDays(t, 3) }),
    task('edulern-lernmeister-dil', 'Dil kursu için öğretmen planlaması', { dueDate: addDays(t, 10), priority: 'low' }),
    task('hicret-aile', 'Danışmanlık randevularını düzenle', { dueDate: addDays(t, -1), priority: 'high' }),
    task('hicret-dini-ramazan', 'Ramazan programı taslağını oluştur', { dueDate: addDays(t, 30), priority: 'low' }),
    task('hicret-ozel-cenaze', 'Cenaze hizmetleri iletişim listesini güncelle', { status: 'done' }),

    // — Belgeler —
    doc('hicret', 'Cami iç yönetmeliği', { category: 'Yönetmelik', description: 'Güncel sürüm' }),
    doc('hicret-program-kermes', 'Kermes 2025 değerlendirme raporu', { category: 'Rapor' }),
    doc('edulern', 'EduLern gGmbH tüzüğü', { category: 'Resmî belge' }),
    doc('edulern-din-hafizlik', 'Hafızlık takip çizelgesi', { category: 'Çizelge' }),

    // — Notlar —
    note('hicret-imamlik', 'Bayram namazı vakitleri duyurulmadan önce kontrol edilecek.', { pinned: true }),
    note('hicret-genclik', 'Gençlerden gelen gezi önerileri bir sonraki toplantıda konuşulacak.'),
    note('edulern-sosyalmedya', 'Yeni dönem tanıtım görselleri için fotoğraf çekimi planlanmalı.'),

    // — Bilgiler —
    info('hicret', 'Adres', 'Hicret Camii'),
    info('hicret', 'Toplantı günü', 'Her ayın ilk Pazartesi'),
    info('edulern', 'Kurum türü', 'gGmbH (kâr amacı gütmeyen)'),
    info('hicret-sohbet-cuma', 'Zaman', 'Her Cuma, yatsı namazından sonra'),
    info('edulern-din-hafizlik', 'Öğrenci sayısı', '—'),
  ];

  const activity: ActivityEntry[] = items
    .filter((i) => i.kind !== 'info')
    .slice(0, 8)
    .map((i, idx) => ({
      id: `seed_act_${idx}`,
      at: ts(15 + idx * 47),
      userId: idx % 3 === 1 ? 'yonetim' : 'ilker',
      action: 'created' as const,
      kind: i.kind,
      areaId: i.areaId,
      title: 'title' in i && i.title ? i.title : 'Not',
    }));

  return { version: SNAPSHOT_VERSION, items, activity, users: DEFAULT_USERS };
}
