import { MAX_SIZE, rejection } from './accepted-files';

describe('rejection', () => {
  it('accepts jars, whatever the case of the extension', () => {
    expect(rejection({ name: 'worldedit-7.3.jar', size: 10 })).toBeNull();
    expect(rejection({ name: 'Geyser-Spigot.JAR', size: 10 })).toBeNull();
  });

  it('rejects other types', () => {
    expect(rejection({ name: 'pack.zip', size: 10 })).toBe('não é um arquivo .jar');
    expect(rejection({ name: 'notas-do-servidor.txt', size: 10 })).toBe('não é um arquivo .jar');
    expect(rejection({ name: 'plugin.jar.disabled', size: 10 })).toBe('não é um arquivo .jar');
  });

  it('rejects empty and oversized files', () => {
    expect(rejection({ name: 'a.jar', size: 0 })).toBe('arquivo vazio');
    expect(rejection({ name: 'a.jar', size: MAX_SIZE + 1 })).toBe('maior que 512 MB (512,0 MB)');
  });

  it('rejects a name already picked, unless that pick was itself refused', () => {
    expect(rejection({ name: 'a.jar', size: 10 }, [{ name: 'a.jar', reason: null }])).toBe(
      'já está na seleção',
    );
    expect(
      rejection({ name: 'a.jar', size: 10 }, [{ name: 'a.jar', reason: 'arquivo vazio' }]),
    ).toBeNull();
  });
});
