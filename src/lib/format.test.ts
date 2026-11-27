import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('Định dạng ngày (formatDate)', () => {
  it('chuyển đổi ngày ISO YYYY-MM-DD sang dd/mm/yyyy', () => {
    expect(formatDate('2026-11-05')).toBe('05/11/2026');
  });
});
