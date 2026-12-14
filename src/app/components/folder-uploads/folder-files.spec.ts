import { batches, insideFolder, packFolders } from './folder-files';

function picked(path: string, size = 1) {
  return { name: path.split('/').at(-1)!, size, webkitRelativePath: path };
}

describe('insideFolder', () => {
  it('drops the picked folder from each path', () => {
    const items = insideFolder([picked('config/mod.toml'), picked('config/deep/a.json')]);
    expect(items.map((item) => item.path)).toEqual(['mod.toml', 'deep/a.json']);
  });

  it('leaves out the junk systems add to folders', () => {
    expect(insideFolder([picked('config/.DS_Store'), picked('config/Thumbs.db')])).toEqual([]);
  });
});

describe('packFolders', () => {
  const files = [
    picked('LITV4/config/a.toml'),
    picked('LITV4/config/sub/b.toml'),
    picked('LITV4/mods/x.jar'),
    picked('LITV4/kubejs/startup.js'),
    picked('LITV4/start.sh'),
    picked('LITV4/modernfix/cache.bin'),
  ];

  it('sends each known folder to the folder of the same name', () => {
    const { groups } = packFolders(files, ['config', 'mods']);
    expect([...groups.keys()]).toEqual(['config', 'mods']);
    expect(groups.get('config')!.map((item) => item.path)).toEqual(['a.toml', 'sub/b.toml']);
  });

  it('names what it leaves out', () => {
    expect(packFolders(files, ['config', 'mods']).ignored).toEqual([
      'kubejs/',
      'modernfix/',
      'start.sh',
    ]);
  });
});

describe('batches', () => {
  const items = [5, 5, 5, 5, 5].map((size, i) => ({ file: { size }, i }));

  it('caps the files per batch', () => {
    expect(batches(items, 2, 100).map((batch) => batch.length)).toEqual([2, 2, 1]);
  });

  it('caps the bytes per batch, but never leaves a big file behind', () => {
    expect(batches(items, 100, 12).map((batch) => batch.length)).toEqual([2, 2, 1]);
    expect(batches([{ file: { size: 50 } }], 100, 10)).toHaveLength(1);
  });
});
