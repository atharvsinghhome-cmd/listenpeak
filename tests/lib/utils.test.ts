// tests/lib/utils.test.ts
import { describe, it, expect } from 'vitest';
import { cn, formatTimeAgo, formatDuration, formatNumber, generateSlug, truncate, getInitials, debounce } from '@/lib/utils';

describe('utils', () => {
  describe('cn', () => {
    it('joins class names', () => {
      expect(cn('a', 'b', 'c')).toBe('a b c');
    });

    it('handles conditional classes', () => {
      expect(cn('base', true && 'conditional', false && 'hidden')).toBe('base conditional');
    });

    it('handles undefined and null', () => {
      expect(cn('base', undefined, null, 'end')).toBe('base end');
    });

    it('merges tailwind classes with twMerge', () => {
      expect(cn('p-2 p-4')).toBe('p-4');
      expect(cn('text-red-500 text-blue-500')).toBe('text-blue-500');
    });
  });

  describe('formatTimeAgo', () => {
    it('formats seconds as "just now"', () => {
      const now = new Date();
      const result = formatTimeAgo(now);
      expect(result).toBe('just now');
    });

    it('formats minutes', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      expect(formatTimeAgo(fiveMinutesAgo)).toBe('5m ago');
    });

    it('formats hours', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      expect(formatTimeAgo(twoHoursAgo)).toBe('2h ago');
    });

    it('formats days', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      expect(formatTimeAgo(threeDaysAgo)).toBe('3d ago');
    });

    it('formats weeks', () => {
      const twoWeeksAgo = new Date(Date.now() - 2 * 7 * 24 * 60 * 60 * 1000);
      expect(formatTimeAgo(twoWeeksAgo)).toBe('2w ago');
    });

    it('formats months', () => {
      const threeMonthsAgo = new Date(Date.now() - 3 * 30 * 24 * 60 * 60 * 1000);
      expect(formatTimeAgo(threeMonthsAgo)).toBe('3mo ago');
    });

    it('formats years', () => {
      const twoYearsAgo = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);
      expect(formatTimeAgo(twoYearsAgo)).toBe('2y ago');
    });
  });

  describe('formatDuration', () => {
    it('formats seconds', () => {
      expect(formatDuration(30000)).toBe('0:30');
      expect(formatDuration(90000)).toBe('1:30');
    });

    it('formats minutes', () => {
      expect(formatDuration(5 * 60 * 1000)).toBe('5:00');
      expect(formatDuration(10 * 60 * 1000)).toBe('10:00');
    });

    it('formats hours', () => {
      expect(formatDuration(90 * 60 * 1000)).toBe('1:30:00');
      expect(formatDuration(2 * 60 * 60 * 1000)).toBe('2:00:00');
    });
  });

  describe('formatNumber', () => {
    it('formats thousands', () => {
      expect(formatNumber(1500)).toBe('1.5K');
      expect(formatNumber(999999)).toBe('1000K');
    });

    it('formats millions', () => {
      expect(formatNumber(1500000)).toBe('1.5M');
      expect(formatNumber(999999999)).toBe('1000M');
    });

    it('returns small numbers as is', () => {
      expect(formatNumber(999)).toBe('999');
      expect(formatNumber(42)).toBe('42');
    });
  });

  describe('generateSlug', () => {
    it('converts to lowercase', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
    });

    it('removes special characters', () => {
      expect(generateSlug('Hello @ World!')).toBe('hello-world');
    });

    it('handles multiple spaces', () => {
      expect(generateSlug('Hello    World')).toBe('hello-world');
    });

    it('trims leading/trailing dashes', () => {
      expect(generateSlug('  Hello World  ')).toBe('hello-world');
    });

    it('truncates long slugs', () => {
      const long = 'a'.repeat(120);
      expect(generateSlug(long).length).toBeLessThanOrEqual(100);
    });
  });

  describe('truncate', () => {
    it('returns original if shorter than limit', () => {
      expect(truncate('Hello', 10)).toBe('Hello');
    });

    it('truncates and adds ellipsis', () => {
      expect(truncate('Hello World', 8)).toBe('Hello...');
    });

    it('handles exact length', () => {
      expect(truncate('Hello', 5)).toBe('Hello');
    });
  });

  describe('getInitials', () => {
    it('gets initials from full name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Alice Bob Charlie')).toBe('AB');
    });

    it('handles single name', () => {
      expect(getInitials('Madonna')).toBe('M');
    });

    it('handles extra spaces', () => {
      expect(getInitials('  John   Doe  ')).toBe('JD');
    });

    it('uppercases', () => {
      expect(getInitials('john doe')).toBe('JD');
    });
  });

  describe('debounce', () => {
    it('delays function execution', async () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      
      debounced();
      debounced();
      debounced();
      
      expect(fn).not.toHaveBeenCalled();
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('passes arguments correctly', async () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 50);
      
      debounced('arg1', 'arg2');
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });
});