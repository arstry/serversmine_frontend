import { Drafts } from './drafts';

describe('Drafts', () => {
  const key = 'paper:properties:server';
  let drafts: Drafts;

  beforeEach(() => {
    drafts = new Drafts();
    drafts.setBase(key, { 'max-players': '20', motd: 'hi' });
  });

  it('sends only edits that differ from the server, and new keys', () => {
    drafts.edit(key, 'max-players', '30');
    drafts.edit(key, 'motd', 'hi');
    drafts.add(key, 'pvp', 'false');
    expect(drafts.changes(key)).toEqual({ 'max-players': '30', pvp: 'false' });
    expect(drafts.count(key)).toBe(2);
  });

  it('marks a tab dirty from any of its sections', () => {
    expect(drafts.dirty('paper:properties:')).toBe(false);
    drafts.edit(key, 'motd', 'hello');
    expect(drafts.dirty('paper:properties:')).toBe(true);
    expect(drafts.dirty('paper:config:')).toBe(false);
    expect(drafts.dirty('fabric:properties:')).toBe(false);
  });

  it('forgets an edit that is undone, and all of them when discarded', () => {
    drafts.edit(key, 'motd', 'hello');
    drafts.reset(key, 'motd');
    expect(drafts.count(key)).toBe(0);
    drafts.edit(key, 'motd', 'hello');
    drafts.add(key, 'pvp', 'false');
    drafts.discard(key);
    expect(drafts.changes(key)).toEqual({});
  });

  it('takes changes saved elsewhere into a base already read', () => {
    drafts.patchBase('paper:properties:world', { difficulty: 'hard' });
    expect(drafts.base('paper:properties:world')).toBeUndefined();
    drafts.setBase('paper:properties:world', { difficulty: 'easy', pvp: 'true' });
    drafts.patchBase('paper:properties:world', { difficulty: 'hard' });
    expect(drafts.base('paper:properties:world')).toEqual({ difficulty: 'hard', pvp: 'true' });
  });
});
