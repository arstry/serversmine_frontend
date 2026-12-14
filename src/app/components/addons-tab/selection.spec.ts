import { allPicked, stillThere, toggled, toggledAll } from './selection';

describe('selection', () => {
  const files = ['a.jar', 'b.jar', 'c.jar'];

  it('ticks and unticks one file', () => {
    expect(toggled([], 'a.jar')).toEqual(['a.jar']);
    expect(toggled(['a.jar', 'b.jar'], 'a.jar')).toEqual(['b.jar']);
  });

  it('ticks every file, or none once all are ticked', () => {
    expect(toggledAll(files, ['b.jar'])).toEqual(files);
    expect(toggledAll(files, files)).toEqual([]);
  });

  it('counts an empty folder as not all ticked', () => {
    expect(allPicked([], [])).toBe(false);
    expect(allPicked(files, ['a.jar', 'b.jar'])).toBe(false);
    expect(allPicked(files, ['c.jar', 'a.jar', 'b.jar'])).toBe(true);
  });

  it('drops the names gone from the folder', () => {
    expect(stillThere(['a.jar', 'gone.jar'], files)).toEqual(['a.jar']);
  });
});
