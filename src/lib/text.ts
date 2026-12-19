/** Türkisch-sensitive Normalisierung für die Suche (İ/ı, Akzente). */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[’']/g, '')
    .trim();
}
