// Story speakers: display names and portrait sprites (see docs/STORY.md).

export const CAST: Record<string, { name: string; portrait: string; enemy?: boolean }> = {
  hadrick: { name: 'Marshal Hadrick', portrait: 'portrait:hadrick' },
  pip: { name: 'Pip', portrait: 'portrait:pip' },
  brenna: { name: 'Brenna', portrait: 'portrait:brenna' },
  wren: { name: 'Wren', portrait: 'portrait:wren' },
  oswin: { name: 'Oswin', portrait: 'portrait:oswin' },
  grubnak: { name: 'Grubnak', portrait: 'portrait:grubnak', enemy: true },
  murk: { name: 'Mother Murk', portrait: 'portrait:murk', enemy: true },
  pyrrhax: { name: 'Pyrrhax', portrait: 'portrait:pyrrhax', enemy: true },
  morvane: { name: 'Morvane', portrait: 'portrait:morvane', enemy: true },
};

export const speaker = (id: string) => CAST[id] ?? { name: id, portrait: `portrait:${id}` };
