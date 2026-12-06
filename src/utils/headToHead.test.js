import { formatWinPercentage } from './headToHead';

test('win percentages keep the leading zero', () => {
    expect(formatWinPercentage(0.5)).toBe('0.500');
    expect(formatWinPercentage(0)).toBe('0.000');
    expect(formatWinPercentage(1)).toBe('1.000');
    expect(formatWinPercentage(null)).toBe('-');
});
