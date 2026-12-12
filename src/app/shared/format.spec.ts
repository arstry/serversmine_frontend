import {
  bytes,
  count,
  dateTime,
  distance,
  duration,
  elapsed,
  fileSize,
  percent,
  plural,
  span,
  statName,
  stripAnsi,
} from './format';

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

  it('writes spans, stopwatches and file sizes', () => {
    expect(span(45000)).toBe('45 s');
    expect(span(180000)).toBe('3 min');
    expect(span(200000)).toBe('3 min 20 s');
    expect(elapsed(67000)).toBe('1:07');
    expect(fileSize(820)).toBe('820 B');
    expect(fileSize(1.4 * 1024 * 1024)).toBe('1,4 MB');
    expect(plural(1, 'arquivo', 'arquivos')).toBe('1 arquivo');
    expect(plural(3, 'arquivo', 'arquivos')).toBe('3 arquivos');
  });

  it("reads the server's own dates and leaves unknown ones as they are", () => {
    const server = dateTime('2026-12-06 13:00:00 -0300');
    expect(server).toBe(
      new Date('2026-12-06T13:00:00-03:00').toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      }),
    );
    expect(dateTime('forever')).toBe('forever');
    expect(dateTime(null)).toBe('—');
  });

  it('strips terminal colors from console lines', () => {
    expect(stripAnsi('\x1b[0;36m[13:02:01 INFO]\x1b[0m: Done')).toBe('[13:02:01 INFO]: Done');
    expect(stripAnsi('[0;33mjoined the game[0m')).toBe('joined the game');
  });
});
