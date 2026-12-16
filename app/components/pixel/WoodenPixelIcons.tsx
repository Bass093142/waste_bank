'use client';

import React, { useMemo } from 'react';
import './pixel-art.css';

export type WoodTone = 'oak' | 'walnut' | 'birch' | 'moss';

export type WoodenIconName =
  | 'dashboard'
  | 'users'
  | 'team'
  | 'settings'
  | 'analytics'
  | 'orders'
  | 'folder'
  | 'lock'
  | 'bell'
  | 'mail'
  | 'search'
  | 'edit'
  | 'trash'
  | 'plus'
  | 'check'
  | 'home'
  | 'heart'
  | 'star'
  | 'trophy'
  | 'sparkles'
  | 'gift'
  | 'signpost'
  | 'chest'
  | 'shield'
  | 'tree'
  | 'crown'
  | 'fire'
  | 'leaf'
  | 'coin'
  | 'scroll'
  | 'lantern'
  | 'calendar'
  | 'clock'
  | 'book'
  | 'chat'
  | 'moon'
  | 'power'
  | 'eye'
  | 'filter'
  | 'tag';

export const WOOD_PALETTES: Record<WoodTone, Record<string, string>> = {
  oak: {
    K: '#2b1810', D: '#5c3317', M: '#8b4f24', L: '#b87333',
    H: '#dfa66b', C: '#f3cfa0', G: '#e8b931', S: '#94a3b8',
    R: '#d94e34', E: '#4f8f45', B: '#4a8db7',
  },
  walnut: {
    K: '#1c100b', D: '#3a2116', M: '#5a3524', L: '#7a4b34',
    H: '#a57255', C: '#d5b096', G: '#e8b931', S: '#94a3b8',
    R: '#d94e34', E: '#4f8f45', B: '#4a8db7',
  },
  birch: {
    K: '#3d2c1e', D: '#8c6a4a', M: '#b9936c', L: '#d6b48c',
    H: '#ecd2b0', C: '#faf0e0', G: '#e8b931', S: '#94a3b8',
    R: '#d94e34', E: '#4f8f45', B: '#4a8db7',
  },
  moss: {
    K: '#1d2416', D: '#3e4d2c', M: '#6e5232', L: '#9a7144',
    H: '#c49b66', C: '#e6cfa3', G: '#e8b931', S: '#94a3b8',
    R: '#d94e34', E: '#5da649', B: '#4a8db7',
  },
};

export const WOODEN_ICON_GRIDS: Record<WoodenIconName, string[]> = {
  dashboard: [
    '................', '.KKKKKK..KKKKKK.', '.KCHHHK..KCHHHK.', '.KHLLMK..KHMMLK.',
    '.KMLDMK..KMDLMK.', '.KMMMMK..KMMMMK.', '.KKKKKK..KKKKKK.', '................',
    '.KKKKKK..KKKKKK.', '.KCHHHK..KCHHHK.', '.KHMGGK..KHLMMK.', '.KMDGMK..KMDLMK.',
    '.KMMMMK..KMMMMK.', '.KKKKKK..KKKKKK.', '................', '................',
  ],
  users: [
    '................', '.....KKKKKK.....', '....KDDDDDDK....', '....KCHHHHCK....',
    '....KCKCCKCK....', '....KCCCCCCK....', '....KCHRRHCK....', '.....KKKKKK.....',
    '...KKKKKKKKKK...', '..KCHHHHHHHHLK..', '..KHMMMMMMMMDK..', '..KMMGGGGGGMMK..',
    '..KMMMMMMMMMMK..', '..KDDDDDDDDDDK..', '..KKKKKKKKKKKK..', '................',
  ],
  team: [
    '................', '..KKKK....KKKK..', '.KDDDDK..KDDDDK.', '.KCHHCK..KCHHCK.',
    '.KCKKCK..KCKKCK.', '.KCCCCK..KCCCCK.', '..KKKK....KKKK..', '.KKKKKK..KKKKKK.',
    'KCHHHHLKKCHHHHLK', 'KHMMMMDKHMMMMMDK', 'KMMGGMMKKMMGGMMK', 'KMMMMMMKKMMMMMMK',
    'KDDDDDDKKDDDDDDK', 'KKKKKKKKKKKKKKKK', '................', '................',
  ],
  settings: [
    '......KKKK......', '......KHHK......', '..KK.KKMMKK.KK..', '.KHHKKHLLHKMMMK.',
    '.KLMMLMMMMMMLDK.', '..KKMMLKKLMMKK..', '.KKMMKCCCCKMMKK.', '.KHLMKCHHLKMLDK.',
    '.KMLMKCLLCKMDMK.', '.KKMMKCCCCKMMKK.', '..KKMMLKKLMMKK..', '.KLMMLMMMMMMLDK.',
    '.KMDKKMLLMKKMDK.', '..KK.KKDDKK.KK..', '......KDDK......', '......KKKK......',
  ],
  analytics: [
    '................', '.KK..........KK.', '.KHK........KEEK', '.KMK...KKKK.KEEK',
    '.KMK...KHHK.KEEK', '.KMK...KLLK.KEEK', '.KMK.KKKMMK.KEEK', '.KMK.KHKMMK.KEEK',
    '.KMK.KMKMMK.KEEK', '.KMK.KMKDDK.KEEK', '.KMK.KMKDDK.KEEK', '.KMK.KDKDDK.KDDK',
    '.KDK.KKKDDKKKDDK', '.KCHHHHHHHHHHHHK', '.KKKKKKKKKKKKKKK', '................',
  ],
  orders: [
    '................', '.KKKKKKKKKKKKKK.', '.KCHHHHHHHHHHLK.', '.KHMMMMMMMMMMDK.',
    '.KKKKKKKKKKKKKK.', '.KCHKKMMMMKKHLK.', '.KMLKKMGGMKKMDK.', '.KMMKMMMMMMKMDK.',
    '.KMMKMLCCLMKMDK.', '.KMMKMLLLLMKMDK.', '.KMMKMMMMMMKMDK.', '.KMDKKKKKKKKMDK.',
    '.KMDDDDDDDDDDMK.', '.KKKKKKKKKKKKKK.', '................', '................',
  ],
  folder: [
    '................', '..KKKKKK........', '.KCHHHHLK.......', '.KHMMMMMKKKKKK..',
    '.KMLLLLLLLLLLMK.', '.KKKKKKKKKKKKKK.', '.KCHHHHHHHHHHLK.', '.KHMMMMMMMMMMDK.',
    '.KMGGGGGGGGGGMK.', '.KMMMMMMMMMMMMK.', '.KMLDDDDDDDDLMK.', '.KMMMMMMMMMMMMK.',
    '.KDDDDDDDDDDDDK.', '.KKKKKKKKKKKKKK.', '................', '................',
  ],
  lock: [
    '.....KKKKKK.....', '....KSSSSSSK....', '...KSK....KSK...', '...KSK....KSK...',
    '...KSK....KSK...', '..KKKKKKKKKKKK..', '..KCHHHHHHHHLK..', '..KHMMMMMMMMDK..',
    '..KMMLKKKKLMMK..', '..KMMKGGGGKMMK..', '..KMMKKGGKKMMK..', '..KMMMKGGKMMMK..',
    '..KMMDDDDDDMMK..', '..KKKKKKKKKKKK..', '................', '................',
  ],
  bell: [
    '......KKKK......', '......KGGK......', '....KKKKKKKK....', '...KCHHHHHHLK...',
    '...KHMMMMMMDK...', '..KCHMMMMMMMDK..', '..KHMMMMMMMMDK..', '..KMMMMRRMDDDK..',
    '..KMMMRRRRDDDK..', '..KMMMMMMMMDDK..', '.KCHHHHHHHHHHLK.', '.KKKKKKKKKKKKKK.',
    '.....KKGGKK.....', '......KKKK......', '................', '................',
  ],
  mail: [
    '................', '................', '.KKKKKKKKKKKKKK.', '.KCHHHHHHHHHHLK.',
    '.KHKMMMMMMMMKHK.', '.KMHKMMMMMMKHMK.', '.KMMHKMGGMKHMMK.', '.KMMMHKKKKHMMMK.',
    '.KMMMMHKKHMMMMK.', '.KMMMHMMMMHMMMK.', '.KMMHMMMMMMHMMK.', '.KMDDDDDDDDDDMK.',
    '.KKKKKKKKKKKKKK.', '................', '................', '................',
  ],
  search: [
    '....KKKKKK......', '..KKCHHHHLKK....', '.KCHBBBBBBHLK...', '.KHBBCCCCBBMDK..',
    '.KMBBCBBBBBMK...', '.KMBBBBBBBBMK...', '.KMDBBBBBBDMK...', '..KKMMMMMMKK....',
    '....KKKKKKMK....', '........KKMHK...', '.........KMHLK..', '..........KMHLK.',
    '...........KMDDK', '............KKKK', '................', '................',
  ],
  edit: [
    '...........KKKK.', '..........KRRRK.', '.........KRRMRK.', '........KGGGGK..',
    '.......KCHHLK...', '......KCHMLK....', '.....KCHMLK.....', '....KCHMLK......',
    '...KCHMLK.......', '..KCHMLK........', '.KCHMLK.........', '.KCMLK..........',
    '.KCCK...........', '.KDK............', '.KK.............', '................',
  ],
  trash: [
    '.....KKKKKK.....', '....KCHHHHLK....', '..KKKKKKKKKKKK..', '..KCHHHHHHHHLK..',
    '..KKKKKKKKKKKK..', '...KCHMMMMMDK...', '...KMLKMLKMDK...', '...KMLKMLKMDK...',
    '...KMLKMLKMDK...', '...KMLKMLKMDK...', '...KMLKMLKMDK...', '...KMMMMMDDDK...',
    '...KDDDDDDDDK...', '...KKKKKKKKKK...', '................', '................',
  ],
  plus: [
    '................', '.....KKKKKK.....', '.....KCHHHK.....', '.....KHLLMK.....',
    '.....KMLDMK.....', '.KKKKKMLDMKKKKK.', '.KCHHHMLDMHHHLK.', '.KHLLMMMMMMMLDK.',
    '.KMLDDDDDDDDMDK.', '.KKKKKMLDMKKKKK.', '.....KMLDMK.....', '.....KMLDMK.....',
    '.....KDDDDK.....', '.....KKKKKK.....', '................', '................',
  ],
  check: [
    '................', '..KKKKKKKKKKKK..', '.KCHHHHHHHHHHLK.', '.KHMMMMMMMMMMDK.',
    '.KMMMMMMMMMEEMK.', '.KMMMMMMMMEEEK..', '.KMEEMMMMEEEK...', '.KMEEEMMEEEK....',
    '.KMMMEEEEEEMK...', '.KMMMMEEEEMMMK..', '.KMMMMMEEMMMMK..', '.KMMMMMMMMMMMK..',
    '.KDDDDDDDDDDDK..', '..KKKKKKKKKKKK..', '................', '................',
  ],
  home: [
    '.......KK.......', '......KHHK......', '....KKCHHCKK....', '...KCHHHHHHCK...',
    '..KCHMMLLMMHCK..', '.KCHMMLLLLMMHCK.', 'KKKMMMMMMMMMMKKK', '.KCHHHHHHHHHHLK.',
    '.KHLMMKKKKMMLDK.', '.KHMMKCCCCKMMDK.', '.KHMMKCHHLKMMDK.', '.KMMMKCGGCKMMDK.',
    '.KMMMKCHHLKMMDK.', '.KDDDKCHHLKDDDK.', '.KKKKKKKKKKKKKK.', '................',
  ],
  heart: [
    '................', '..KKKK....KKKK..', '.KCHHLK..KCHHLK.', 'KCHLLMLKKCHLLMLK',
    'KHLMMMMHHLMMMMDK', 'KMLLMMMMMMMMMMDK', 'KMMMRRRRRRMMMMDK', 'KMMRRRRRRRRMMMDK',
    '.KMMRRRRRRMMMDK.', '..KMMRRRRMMMDK..', '...KMMRRMMMDK...', '....KMMMMMDK....',
    '.....KMMMDK.....', '......KMDK......', '.......KK.......', '................',
  ],
  star: [
    '.......KK.......', '......KCHK......', '......KHMK......', '.....KCHLMK.....',
    '.KKKKKHLLMMKKKK.', 'KCHHHHHHHHHHHHLK', '.KHLLMMGGMMLLDK.', '..KHMMGGGGMMDK..',
    '...KMMGGGGMDK...', '...KHMMMMMMDK...', '..KCHMMKKMMMDK..', '..KHMDK..KMDMK..',
    '.KCHKK....KKMDK.', '.KKK........KKK.', '................', '................',
  ],
  trophy: [
    '................', '..KKKKKKKKKKKK..', '.KCHHHHHHHHHHLK.', 'KKHMGGGGGGGGMDKK',
    'KHKMGGGGGGGGMKHK', 'KHKMMMMMMMMMMKHK', '.KKKMMMMMMMMKKK.', '...KMLDDDDLMK...',
    '....KMMMMMMK....', '.....KMMMMK.....', '......KMMK......', '....KKKKKKKK....',
    '...KCHHHHHHLK...', '...KKKKKKKKKK...', '................', '................',
  ],
  sparkles: [
    '.......KK.......', '......KGGK......', '......KCHK......', '.....KCHHLK.....',
    '..KKKCHMMHLKKK..', '.KGGCHMMMMHCGGK.', '..KKKCHMMHLKKK..', '.....KCHHLK.....',
    '......KCHK......', '..KK..KGGK......', '.KGGK..KK...KK..', '..KK.......KGGK.',
    '............KK..', '................', '................', '................',
  ],
  gift: [
    '....KK....KK....', '...KRRK..KRRK...', '....KKKKKKKK....', '.KKKKKKKKKKKKKK.',
    '.KCHHHKRRKHHHLK.', '.KHMMMKRRKMMMDK.', '.KKKKKKKKKKKKKK.', '..KMMMKRRKMMMK..',
    '..KMMMKRRKMMMK..', '..KRRRRRRRRRRK..', '..KMMMKRRKMMMK..', '..KMMMKRRKMMMK..',
    '..KDDDDDDDDDDK..', '..KKKKKKKKKKKK..', '................', '................',
  ],
  signpost: [
    '......KKKK......', '......KCHK......', '.KKKKKKKKKKKK...', '.KCHHHHHHHHHLK..',
    '.KHMMMMMMMMMMHK.', '.KMLDDDDDDDDMLK.', '.KKKKKKKKKKKK...', '......KMMK......',
    '...KKKKKKKKKKK..', '..KCHHHHHHHHHLK.', '.KCHMMMMMMMMMMK.', '..KDDDDDDDDDDDK.',
    '...KKKKKKKKKKK..', '......KMMK......', '......KDDK......', '......KKKK......',
  ],
  chest: [
    '................', '..KKKKKKKKKKKK..', '.KCHHHHHHHHHHLK.', '.KGGMMMMMMMMGGK.',
    '.KGGCCCCCCCCGGK.', '.KKKKKKKKKKKKKK.', '.KGGMMKKKKMMGGK.', '.KMMMKGGGGKMMMK.',
    '.KMMMKGGGGKMMMK.', '.KMMDDDDDDDDMMK.', '.KGGDDDDDDDDGGK.', '.KMMMMMMMMMMMMK.',
    '.KDDDDDDDDDDDDK.', '.KKKKKKKKKKKKKK.', '................', '................',
  ],
  shield: [
    '..KKKKKKKKKKKK..', '.KSSSSSSSSSSSSK.', '.KSCHHHHHHHHLKS.', '.KSHMMMMMMMMDKS.',
    '.KSMGGGGGGGGMKS.', '.KSMGCCCCCCGMKS.', '.KSMGGGGGGGGMKS.', '.KSMMMMMMMMMMKS.',
    '..KSMLDDDDLMKS..', '..KSMMMMMMMMKS..', '...KSMMMMMMKS...', '....KSMMMMKS....',
    '.....KSMMKS.....', '......KSSK......', '.......KK.......', '................',
  ],
  tree: [
    '.......KK.......', '......KEEK......', '.....KEEEEK.....', '....KEEEEEEK....',
    '.....KEEEEK.....', '...KKEEEEEEKK...', '..KEEEEEEEEEEK..', '....KEEEEEEK....',
    '..KKEEEEEEEEKK..', '.KEEEEEEEEEEEEK.', '.KKKKKKKKKKKKKK.', '......KMMK......',
    '......KMMK......', '......KDDK......', '.....KKKKKK.....', '................',
  ],
  crown: [
    '................', '.KK....KK....KK.', '.KGK..KGGK..KGK.', '.KCK..KCCK..KCK.',
    '.KMK.KMGGMK.KMK.', '.KMKKMMGGMMKKMK.', '.KMMMMMMMMMMMMK.', '.KMMRMMGGMMRMMK.',
    '.KMMMMMMMMMMMMK.', '.KCHHHHHHHHHHLK.', '.KDDDDDDDDDDDDK.', '.KKKKKKKKKKKKKK.',
    '................', '................', '................', '................',
  ],
  fire: [
    '.......KK.......', '......KRRK......', '.....KRRRRK.....', '....KRRGGRRK....',
    '...KRRGGGGRRK...', '...KRGGCCGGK....', '..KRRGGCCGGRK...', '..KRRGGGGGGKK...',
    '...KRRRRRRRK....', '....KKKKKKK.....', '..KKKKKKKKKKK...', '.KCHHHHHHHHHLK..',
    '.KDDDDDDDDDDDK..', '..KKKKKKKKKKK...', '................', '................',
  ],
  leaf: [
    '................', '........KKKKKK..', '......KKEEEEEK..', '....KKEEEEEEEKK.',
    '...KEEECCEEEEKK.', '..KEEECEEEEEEEK.', '..KEECEEEEEEKK..', '..KECEEEEEEKK...',
    '..KCEEEEEEKK....', '..KMMKKKKK......', '.KMMK...........', '.KDDK...........',
    '.KKK............', '................', '................', '................',
  ],
  coin: [
    '................', '.....KKKKKK.....', '...KKGGGGGGKK...', '..KGGCCCCCCGGK..',
    '.KGGCGGGGGGCCGK.', '.KGCGCCCCCCGGGK.', '.KGCGCCCCCCGGGK.', '.KGCGCCCCCCGGGK.',
    '.KGGCGGGGGGCCGK.', '..KGGCCCCCCGGK..', '...KKGGGGGGKK...', '.....KKKKKK.....',
    '................', '................', '................', '................',
  ],
  scroll: [
    '...KKKKKKKKKK...', '..KCHHHHHHHHLK..', '..KKKKKKKKKKKK..', '...KCCCCCCCCK...',
    '...KCCHHHHCCK...', '...KCCCCCCCCK...', '...KCCHHHCCCK...', '...KCCCCCCCCK...',
    '...KCCHHHHCCK...', '...KCCCCCCCCK...', '..KKKKKKKKKKKK..', '..KCHHHHHHHHLK..',
    '...KKKKKKKKKK...', '................', '................', '................',
  ],
  lantern: [
    '......KKKK......', '.....KGGGGK.....', '...KKKKKKKKKK...', '..KCHHHHHHHHLK..',
    '..KKKKKKKKKKKK..', '...KMKGGGGKMK...', '...KMKGCCCGGK...', '...KMKGCCCCGK...',
    '...KMKGGGGGGK...', '...KMKMMMMKMK...', '..KKKKKKKKKKKK..', '..KCHHHHHHHHLK..',
    '..KKKKKKKKKKKK..', '................', '................', '................',
  ],
  calendar: [
    '...KK......KK...', '...KCK....KCK...', '.KKKKKKKKKKKKKK.', '.KRRRRRRRRRRRRK.',
    '.KRRRRRRRRRRRRK.', '.KKKKKKKKKKKKKK.', '.KCHHHHHHHHHHLK.', '.KHMMKMMKMMKMDK.',
    '.KMMMKMMKMMKMDK.', '.KMMMMMMMMMMMDK.', '.KMMKGGKMMKMMDK.', '.KMMKGGKMMKMMDK.',
    '.KDDDDDDDDDDDDK.', '.KKKKKKKKKKKKKK.', '................', '................',
  ],
  clock: [
    '....KKKKKKKK....', '..KKCHHHHHHLKK..', '.KCHMCCCCCCMLHK.', '.KHMCCHKKHCCMDK.',
    'KCHMCCHKKHCCMHLK', 'KHMMCCHKKHCCMMDK', 'KMMMCCHKKCCMMMDK', 'KMMMCCCGGGGGMMDK',
    'KMMMCCCCCCCCMMDK', 'KMMDDDDDDDDDDMDK', '.KHMMDDDDDDMMDK.', '.KDMDDDDDDDDMDK.',
    '..KKDDDDDDDDKK..', '....KKKKKKKK....', '................', '................',
  ],
  chat: [
    '................',
          '..KKKKKKKKKKKK..',
          '.KCHHHHHHHHHHLK.',
          '.KHMMMMMMMMMMDK.',
          '.KMMCCKMMCKCCMK.',
          '.KMMCCKMMCKCCMK.',
          '.KMMMMMMMMMMMMK.',
          '.KDDDDDDDDDDDDK.',
          '..KKKKKMMKKKKK..',
          '......KMMK......',
          '.....KMDK.......',
          '.....KKK........',
          '................',
          '................',
          '................',
          '................'
  ],
  moon: [
    '................',
          '......KKKKK.....',
          '....KKCGGGKK....',
          '...KCCGGGGK.....',
          '..KCCGGGGK......',
          '..KCGGGGK.......',
          '..KCGGGGK.......',
          '..KCGGGGK.......',
          '..KCGGGGGK......',
          '...KGGGGGGK.....',
          '....KKGGGGGGK...',
          '......KKKKKK....',
          '................',
          '................',
          '................',
          '................'
  ],
  power: [
    '......KKKK......',
          '......KRRK......',
          '...KK.KRRK.KK...',
          '..KCHK.KK.KHCK..',
          '.KCHMK.RR.KMHCK.',
          '.KHMK..RR..KMHK.',
          '.KMLK..KK..KLMK.',
          '.KMLK......KLMK.',
          '.KMLK......KLMK.',
          '.KMDK......KDMK.',
          '..KMDK....KDMK..',
          '..KKMDKKKKDMKK..',
          '...KKDDDDDDKK...',
          '.....KKKKKK.....',
          '................',
          '................'
  ],
  eye: [
    '................',
          '................',
          '....KKKKKKKK....',
          '..KKCHHHHHHLKK..',
          '.KCHMCCCCCCMLHK.',
          'KCHMCBBBBBBCCMLK',
          'KHMCCBBKKBBCCMDK',
          'KHMCCBBKKBBCCMDK',
          'KMMCCBBBBBBCCMDK',
          '.KDMCCCCCCCCMDK.',
          '..KKMMMMMMMMKK..',
          '....KKKKKKKK....',
          '................',
          '................',
          '................',
          '................'
  ],
  filter: [
    '................',
          '.KKKKKKKKKKKKKK.',
          '.KCHHHHHHHHHHLK.',
          '.KHMMMMMMMMMMDK.',
          '..KKMMMMMMMMKK..',
          '...KKMMMMMMKK...',
          '....KKMMMMKK....',
          '.....KKMMKK.....',
          '......KMMK......',
          '......KMMK......',
          '......KMMK......',
          '......KDDK......',
          '.......KKK......',
          '................',
          '................',
          '................'
  ],
  tag: [
    '................',
          '..KKKKKK........',
          '.KCHHHHKK.......',
          '.KHKCCKMHK......',
          '.KHKCCKMHLK.....',
          '.KCHHHHMMHLK....',
          '..KKMMMMMMHLK...',
          '...KKMMMMMMHLK..',
          '....KKMMMMMMDK..',
          '.....KKMMMMDK...',
          '......KKMMDK....',
          '.......KKKK.....',
          '................',
          '................',
          '................',
          '................'
  ],
  book: [
    '................', '..KKKKKKKKKKK...', '.KCHHHHHHHHHLK..', '.KHMMMMMMMMMDK..',
    '.KMGGGGGGGGGMK..', '.KMGCCCCCCCGMK..', '.KMGGGGGGGGGMK..', '.KMMMMMMMMMMMK..',
    '.KMMMMMMMMMMMK..', '.KDDDDDDDDDDDK..', '.KCCCCCCCCCCCK..', '.KKKKKKKKKKKKK..',
    '................', '................', '................', '................',
  ],
};

interface WoodenPixelIconProps {
  name: WoodenIconName;
  size?: number;
  pxSize?: number;
  tone?: WoodTone;
  bounce?: boolean;
  className?: string;
}

export function WoodenPixelIcon({
  name,
  size = 2,
  pxSize,
  tone = 'oak',
  bounce = true,
  className = '',
}: WoodenPixelIconProps) {
  const effectiveSize = pxSize ?? size;
  const boxShadow = useMemo(() => {
    const grid = WOODEN_ICON_GRIDS[name] || WOODEN_ICON_GRIDS.leaf;
    const palette = WOOD_PALETTES[tone] || WOOD_PALETTES.oak;
    const shadows: string[] = [];
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && palette[ch]) {
          shadows.push(`${x * effectiveSize}px ${y * effectiveSize}px 0 0 ${palette[ch]}`);
        }
      }
    }
    return shadows.join(', ');
  }, [name, effectiveSize, tone]);

  return (
    <span
      aria-hidden="true"
      className={`relative inline-block shrink-0 pixel-art-crisp ${bounce ? 'g2v-px-hover-bounce' : ''} ${className}`}
      style={{ width: effectiveSize * 16, height: effectiveSize * 16 }}
    >
      <span
        className="block absolute top-0 left-0 bg-transparent"
        style={{ width: effectiveSize, height: effectiveSize, boxShadow }}
      />
    </span>
  );
}
