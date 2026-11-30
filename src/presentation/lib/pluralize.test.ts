import { describe, expect, it } from 'vitest';
import { formatCount, pluralize } from './pluralize';

describe('pluralize', () => {
  it('uses the singular form only for exactly one item', () => {
    expect(pluralize(1, 'item', 'itens')).toBe('item');
    expect(pluralize(0, 'item', 'itens')).toBe('itens');
    expect(pluralize(13, 'item', 'itens')).toBe('itens');
  });

  it('prefixes the count', () => {
    expect(formatCount(1, 'proposta encontrada', 'propostas encontradas')).toBe('1 proposta encontrada');
    expect(formatCount(14, 'proposta encontrada', 'propostas encontradas')).toBe('14 propostas encontradas');
  });
});
