import { bytes, count, distance, duration, percent, statName } from './format';

describe('format', () => {
  it('writes bytes in binary units', () => {
    expect(bytes(512)).toBe('512 B');
    expect(bytes(1536)).toBe('1,5 KiB');
    expect(bytes(3 * 1024 ** 3)).toBe('3,0 GiB');
    expect(bytes(null)).toBe('—');
  });

  it('writes percentages and counts', () => {
    expect(percent(5)).toBe('5,0%');
    expect(count(12345)).toBe('12.345');
  });

  it('writes durations', () => {
    expect(duration(3600 * 3 + 300)).toBe('3h 05min');
    expect(duration(720)).toBe('12min');
    expect(duration(30)).toBe('menos de 1min');
  });

  it('writes distances and statistic names', () => {
    expect(distance(50000)).toBe('500 m');
    expect(distance(150000)).toBe('1,5 km');
    expect(distance(250000)).toBe('2,5 km');
    expect(statName('minecraft:walk_one_cm')).toBe('walk one cm');
  });
});
