import type { Area, AreaNode, OrgKey } from '../types';

/**
 * Vollständige Organisationsstruktur von HAYAT – İlker Hocam.
 * Die IDs sind stabil und dienen später als Fremdschlüssel in der Datenbank.
 */
export const ORG_TREE: AreaNode = {
  id: 'hayat',
  name: 'HAYAT – İlker Hocam',
  description: 'İlker Hocam’ın tüm sorumluluk alanlarının merkezi görünümü.',
  children: [
    {
      id: 'hicret',
      name: 'Hicret Camii',
      description: 'Cami bünyesindeki dini, sosyal ve idari faaliyetler.',
      children: [
        {
          id: 'hicret-dini',
          name: 'Dini Faaliyetler',
          children: [
            { id: 'hicret-dini-ramazan', name: 'Ramazan' },
            { id: 'hicret-dini-zekat', name: 'Zekât/Fitre' },
            { id: 'hicret-dini-kurban', name: 'Kurban' },
            { id: 'hicret-dini-bayramlar', name: 'Bayramlar' },
            { id: 'hicret-dini-mubarek', name: 'Mübarek Gün ve Geceler' },
          ],
        },
        {
          id: 'hicret-ozel',
          name: 'Özel Günler',
          children: [
            { id: 'hicret-ozel-dugun', name: 'Düğün' },
            { id: 'hicret-ozel-sunnet', name: 'Sünnet Düğünü' },
            { id: 'hicret-ozel-nisan', name: 'Nişan/Söz' },
            { id: 'hicret-ozel-mevlid', name: 'Mevlid' },
            { id: 'hicret-ozel-nikah', name: 'İmam Nikâhı' },
            { id: 'hicret-ozel-taziye', name: 'Taziye' },
            { id: 'hicret-ozel-hasta', name: 'Hasta Ziyareti' },
            { id: 'hicret-ozel-cenaze', name: 'Cenaze' },
          ],
        },
        {
          id: 'hicret-genclik',
          name: 'Gençlik',
          children: [
            { id: 'hicret-genclik-erkek', name: 'Erkek Kolları' },
            { id: 'hicret-genclik-kiz', name: 'Kız Kolları' },
          ],
        },
        {
          id: 'hicret-kadin',
          name: 'Kadın Yönetimi',
          children: [
            { id: 'hicret-kadin-baskan', name: 'Başkan' },
            { id: 'hicret-kadin-baskanyrd', name: 'Başkan Yrd.' },
          ],
        },
        {
          id: 'hicret-erkek',
          name: 'Erkek Yönetimi',
          children: [
            { id: 'hicret-erkek-baskan', name: 'Başkan' },
            { id: 'hicret-erkek-baskanyrd', name: 'Başkan Yrd.' },
          ],
        },
        { id: 'hicret-imamlik', name: 'İmamlık' },
        {
          id: 'hicret-sohbet',
          name: 'Sohbetler',
          children: [
            { id: 'hicret-sohbet-genclik', name: 'Gençlik' },
            { id: 'hicret-sohbet-cumartesi', name: 'Cumartesi Akşamı' },
            { id: 'hicret-sohbet-cuma', name: 'Cuma Sohbeti' },
          ],
        },
        { id: 'hicret-bina', name: 'Bina Sorumlusu' },
        { id: 'hicret-kampanya', name: 'Kampanya' },
        {
          id: 'hicret-program',
          name: 'Programlar',
          children: [
            { id: 'hicret-program-kermes', name: 'Kermes' },
            { id: 'hicret-program-yaz', name: 'Yaz Şenliği' },
          ],
        },
        { id: 'hicret-sosyalmedya', name: 'Sosyal Medya' },
        { id: 'hicret-aile', name: 'Aile ve Sosyal Danışmanlık' },
        { id: 'hicret-dis', name: 'Dış İlişkiler' },
      ],
    },
    {
      id: 'edulern',
      name: 'EduLern gGmbH',
      description: 'Eğitim, kurs ve din dersi faaliyetleri.',
      children: [
        {
          id: 'edulern-lernmeister',
          name: 'Lernmeister',
          children: [
            { id: 'edulern-lernmeister-etut', name: 'Etüt' },
            { id: 'edulern-lernmeister-dil', name: 'Dil Kursu' },
          ],
        },
        {
          id: 'edulern-din',
          name: 'Din Dersi',
          children: [
            { id: 'edulern-din-umum', name: 'Umuma Açık Ders' },
            { id: 'edulern-din-genc', name: 'Gençlere Özel Ders' },
            { id: 'edulern-din-arapca', name: 'Arapça' },
            { id: 'edulern-din-hafizlik', name: 'Hafızlık' },
            { id: 'edulern-din-ihtisas', name: 'Kur’an İhtisas' },
            { id: 'edulern-din-hazirlik', name: 'Kur’an Hazırlık' },
            { id: 'edulern-din-cuz', name: 'Cüz' },
            { id: 'edulern-din-kres', name: 'Kreş' },
          ],
        },
        { id: 'edulern-sosyalmedya', name: 'Sosyal Medya' },
      ],
    },
  ],
};

function flatten(): Map<string, Area> {
  const map = new Map<string, Area>();
  const walk = (node: AreaNode, parent: Area | null, org: OrgKey) => {
    const nodeOrg: OrgKey = parent === null ? 'root' : parent.org === 'root' ? (node.id as OrgKey) : org;
    const area: Area = {
      id: node.id,
      name: node.name,
      description: node.description,
      parentId: parent?.id ?? null,
      childIds: (node.children ?? []).map((c) => c.id),
      org: nodeOrg,
      depth: parent ? parent.depth + 1 : 0,
      path: parent ? [...parent.path, node.id] : [node.id],
    };
    map.set(area.id, area);
    node.children?.forEach((c) => walk(c, area, nodeOrg));
  };
  walk(ORG_TREE, null, 'root');
  return map;
}

export const AREAS: ReadonlyMap<string, Area> = flatten();
export const ROOT_ID = ORG_TREE.id;
export const ORG_IDS = ['hicret', 'edulern'] as const;

export function getArea(id: string): Area | undefined {
  return AREAS.get(id);
}

/** Alle Nachfahren (ohne den Bereich selbst). */
export function getDescendantIds(id: string): string[] {
  const out: string[] = [];
  const stack = [...(AREAS.get(id)?.childIds ?? [])];
  while (stack.length) {
    const next = stack.shift()!;
    out.push(next);
    stack.push(...(AREAS.get(next)?.childIds ?? []));
  }
  return out;
}

/** Anzeigename inklusive übergeordnetem Bereich bei mehrdeutigen Namen (z. B. „Başkan“). */
export function getAreaLabel(id: string): string {
  const area = AREAS.get(id);
  if (!area) return id;
  if (area.depth >= 3 || ['Başkan', 'Başkan Yrd.', 'Gençlik', 'Sosyal Medya'].includes(area.name)) {
    const parent = area.parentId ? AREAS.get(area.parentId) : undefined;
    if (parent && parent.depth > 0) return `${parent.name} · ${area.name}`;
  }
  return area.name;
}

export const ORG_LABELS: Record<OrgKey, string> = {
  root: 'HAYAT',
  hicret: 'Hicret Camii',
  edulern: 'EduLern gGmbH',
};
