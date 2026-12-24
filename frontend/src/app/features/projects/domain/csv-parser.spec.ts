import { describe, expect, it } from 'vitest';
import { parseCsvLine } from './csv-parser';

describe('parseCsvLine', () => {
  it('splits plain comma-separated cells', () => {
    expect(parseCsvLine('Epic,Customer onboarding,High')).toEqual(['Epic', 'Customer onboarding', 'High']);
  });

  it('preserves commas inside quoted cells', () => {
    expect(parseCsvLine('Feature,"Customer, portal",To do')).toEqual(['Feature', 'Customer, portal', 'To do']);
  });

  it('unescapes doubled quotes inside quoted cells', () => {
    expect(parseCsvLine('Task,"Say ""hello""",Medium')).toEqual(['Task', 'Say "hello"', 'Medium']);
  });

  it('preserves empty and trailing cells', () => {
    expect(parseCsvLine('E-1,,Epic,')).toEqual(['E-1', '', 'Epic', '']);
  });
});
