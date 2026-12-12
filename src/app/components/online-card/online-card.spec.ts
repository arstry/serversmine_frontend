import { TestBed } from '@angular/core/testing';
import { provideTaiga } from '@taiga-ui/core';
import { OnlinePlayers } from '../../api/types';
import { OnlineCard } from './online-card';

describe('OnlineCard', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [OnlineCard], providers: [provideTaiga()] }),
  );

  function render(state: string, online?: OnlinePlayers): HTMLElement {
    const fixture = TestBed.createComponent(OnlineCard);
    fixture.componentRef.setInput('state', state);
    fixture.componentRef.setInput('online', online);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it("counts against the server's own max-players", () => {
    const card = render('running', { running: true, online: 2, max: 8, names: ['Steve', 'Alex'] });
    expect(card.querySelector('.count')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('2/ 8');
    expect([...card.querySelectorAll('.names .tag')].map((tag) => tag.textContent?.trim())).toEqual(
      ['Steve', 'Alex'],
    );
  });

  it('says how many are not named when the server lists fewer names', () => {
    const card = render('running', { running: true, online: 14, max: 20, names: ['Steve'] });
    expect(card.querySelector('.tag-outline')?.textContent?.trim()).toBe('e mais 13');
  });

  it('shows nobody online while the server is stopped, even with an older reading', () => {
    const card = render('exited', { running: true, online: 3, max: 20, names: ['Steve'] });
    expect(card.querySelector('.count')).toBeNull();
    expect(card.textContent).toContain('Servidor parado — não está rodando');
  });
});
