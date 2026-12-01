import { describe, it, expect } from 'vitest';
import { contactSchema } from './schema';

const valid = {
  name: 'Анна Смирнова',
  company: 'Northstar',
  email: 'anna@example.com',
  status: 'Новый',
};

describe('contactSchema', () => {
  it('accepts a valid contact', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it('requires a name and company', () => {
    expect(
      contactSchema.safeParse({ ...valid, name: ' ', company: '' }).success
    ).toBe(false);
  });

  it('accepts an empty email but rejects malformed email', () => {
    expect(contactSchema.safeParse({ ...valid, email: '' }).success).toBe(true);
    expect(
      contactSchema.safeParse({ ...valid, email: 'not-an-email' }).success
    ).toBe(false);
  });

  it('accepts only known statuses', () => {
    expect(
      contactSchema.safeParse({ ...valid, status: 'Unknown' }).success
    ).toBe(false);
  });
});
