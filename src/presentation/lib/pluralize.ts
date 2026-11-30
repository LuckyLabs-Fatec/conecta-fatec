/**
 * Escolhe a forma singular ou plural conforme a quantidade.
 * Ex.: formatCount(1, 'item encontrado', 'itens encontrados') -> "1 item encontrado"
 */
export const pluralize = (count: number, singular: string, plural: string): string => (
  count === 1 ? singular : plural
);

export const formatCount = (count: number, singular: string, plural: string): string => (
  `${count} ${pluralize(count, singular, plural)}`
);
