import { describe, expect, test } from '@jest/globals';

describe('Ticket booking input rules', () => {
  test.each([0, -1, 1.5, 'abc', null])('rejects invalid ticket count: %s', (tickets) => {
    const count = Number(tickets);
    expect(Number.isInteger(count) && count >= 1).toBe(false);
  });

  test.each([1, 2, 20])('accepts positive whole ticket count: %s', (tickets) => {
    expect(Number.isInteger(tickets) && tickets >= 1).toBe(true);
  });
});
