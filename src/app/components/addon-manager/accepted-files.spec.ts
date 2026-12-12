import { MAX_SIZE, rejection } from './accepted-files';

describe('rejection', () => {
  it('accepts jars, whatever the case of the extension', () => {
    expect(rejection({ name: 'worldedit-7.3.jar', size: 10 })).toBeNull();
    expect(rejection({ name: 'Essentials.JAR', size: 10 })).toBeNull();
  });

  it('rejects other types', () => {
    expect(rejection({ name: 'pack.zip', size: 10 })).toBe('Apenas arquivos .jar');
    expect(rejection({ name: 'modpack.mrpack', size: 10 })).toBe('Apenas arquivos .jar');
    expect(rejection({ name: 'plugin.jar.disabled', size: 10 })).toBe('Apenas arquivos .jar');
  });

  it('rejects empty and oversized files', () => {
    expect(rejection({ name: 'a.jar', size: 0 })).toBe('Arquivo vazio');
    expect(rejection({ name: 'a.jar', size: MAX_SIZE + 1 })).toBe('Maior que 512 MB');
  });
});
