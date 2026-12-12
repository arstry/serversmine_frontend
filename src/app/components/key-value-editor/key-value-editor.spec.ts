import { TestBed } from '@angular/core/testing';
import { provideTaiga } from '@taiga-ui/core';
import { KeyValueEditor } from './key-value-editor';

describe('KeyValueEditor', () => {
  async function render(values: Record<string, string>) {
    await TestBed.configureTestingModule({
      imports: [KeyValueEditor],
      providers: [provideTaiga()],
    }).compileComponents();
    const fixture = TestBed.createComponent(KeyValueEditor);
    fixture.componentRef.setInput('heading', 'Ambiente');
    fixture.componentRef.setInput('values', values);
    await fixture.whenStable();
    return fixture;
  }

  it('renders one field per key', async () => {
    const fixture = await render({ PUID: '1000', HOST_PORT: '25565' });
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll('input');
    expect(Array.from(inputs).map((input) => input.id)).toEqual(['PUID', 'HOST_PORT']);
  });

  it('emits only the keys that changed', async () => {
    const fixture = await render({ PUID: '1000', HOST_PORT: '25565' });
    const saved: Record<string, string>[] = [];
    fixture.componentInstance.save.subscribe((changes) => saved.push(changes));

    const port = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#HOST_PORT')!;
    port.value = '25570';
    port.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));

    expect(saved).toEqual([{ HOST_PORT: '25570' }]);
  });
});
