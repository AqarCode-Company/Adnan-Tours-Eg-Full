import { describe, expect, it } from 'vitest';
import { parseStringEnum } from './enum';

enum Status {
  Active = 'active',
  Inactive = 'inactive',
}

describe('parseStringEnum', () => {
  it('returns a matching enum value', () => {
    expect(parseStringEnum(Status, 'active')).toBe(Status.Active);
    expect(parseStringEnum(Status, 'inactive')).toBe(Status.Inactive);
  });

  it('rejects unknown values and enum keys', () => {
    expect(parseStringEnum(Status, 'unknown')).toBeUndefined();
    expect(parseStringEnum(Status, 'Active')).toBeUndefined();
    expect(parseStringEnum(Status, '')).toBeUndefined();
  });
});
