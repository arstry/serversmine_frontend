import { TestBed } from '@angular/core/testing';
import { provideTaiga } from '@taiga-ui/core';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  it.each([
    ['running', 'Rodando'],
    ['exited', 'Parado'],
    ['absent', 'Não criado'],
    ['removing', 'removing'],
  ])('shows %s as %s', async (state, label) => {
    await TestBed.configureTestingModule({
      imports: [StatusBadge],
      providers: [provideTaiga()],
    }).compileComponents();
    const fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('state', state);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe(label);
  });
});
