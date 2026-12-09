import type { Constellation } from '@/data/types';

export const constellations: Constellation[] = [
  {
    id: 'uma',
    name: 'Ursa Major',
    genitive: 'Ursae Majoris',
    mythology:
      'The Great Bear — in Greek myth, Callisto was transformed into a bear and set among the stars. Its bowl and handle form the Big Dipper.',
    brightestStarId: 'eps-uma',
    memberStarIds: [
      'alp-uma',
      'bet-uma',
      'gam-uma',
      'del-uma',
      'eps-uma',
      'zet-uma',
      'eta-uma',
    ],
    lines: [
      ['alp-uma', 'bet-uma'],
      ['bet-uma', 'gam-uma'],
      ['gam-uma', 'del-uma'],
      ['del-uma', 'alp-uma'],
      ['del-uma', 'eps-uma'],
      ['eps-uma', 'zet-uma'],
      ['zet-uma', 'eta-uma'],
    ],
  },
  {
    id: 'ori',
    name: 'Orion',
    genitive: 'Orionis',
    mythology:
      'The Hunter strides the equator with a three-star belt — Las Tres Marías (Mintaka, Alnilam, Alnitak) in Spanish folk sky lore. Rigel and Betelgeuse mark his foot and shoulder.',
    brightestStarId: 'bet-ori',
    aliases: [
      'Las Tres Marías',
      'Tres Marías',
      'Orion\'s Belt',
      'El Cinturón de Orión',
    ],
    memberStarIds: [
      'alp-ori',
      'bet-ori',
      'gam-ori',
      'del-ori',
      'eps-ori',
      'zet-ori',
      'kap-ori',
    ],
    lines: [
      ['alp-ori', 'gam-ori'],
      ['gam-ori', 'del-ori'],
      ['del-ori', 'eps-ori'],
      ['eps-ori', 'zet-ori'],
      ['zet-ori', 'kap-ori'],
      ['kap-ori', 'bet-ori'],
      ['bet-ori', 'del-ori'],
      ['alp-ori', 'zet-ori'],
    ],
  },
  {
    id: 'cas',
    name: 'Cassiopeia',
    genitive: 'Cassiopeiae',
    mythology:
      'The vain queen sits on her W-shaped throne near the north celestial pole — easy to spot on autumn nights.',
    brightestStarId: 'gam-cas',
    memberStarIds: [
      'alp-cas',
      'bet-cas',
      'gam-cas',
      'del-cas',
      'eps-cas',
    ],
    lines: [
      ['bet-cas', 'alp-cas'],
      ['alp-cas', 'gam-cas'],
      ['gam-cas', 'del-cas'],
      ['del-cas', 'eps-cas'],
    ],
  },
  {
    id: 'cyg',
    name: 'Cygnus',
    genitive: 'Cygni',
    mythology:
      'The Swan flies the Milky Way with Deneb at its tail. Cross-shaped wings make the Northern Cross.',
    brightestStarId: 'alp-cyg',
    memberStarIds: [
      'alp-cyg',
      'gam-cyg',
      'eps-cyg',
      'del-cyg',
      'bet-cyg',
    ],
    lines: [
      ['alp-cyg', 'gam-cyg'],
      ['gam-cyg', 'bet-cyg'],
      ['del-cyg', 'gam-cyg'],
      ['gam-cyg', 'eps-cyg'],
    ],
  },
  {
    id: 'leo',
    name: 'Leo',
    genitive: 'Leonis',
    mythology:
      'The Nemean Lion of Heracles. Regulus sits at the heart; the sickle forms the mane.',
    brightestStarId: 'alp-leo',
    memberStarIds: [
      'alp-leo',
      'bet-leo',
      'gam-leo',
      'del-leo',
      'eps-leo',
    ],
    lines: [
      ['eps-leo', 'gam-leo'],
      ['gam-leo', 'alp-leo'],
      ['alp-leo', 'del-leo'],
      ['del-leo', 'bet-leo'],
    ],
  },
  {
    id: 'sco',
    name: 'Scorpius',
    genitive: 'Scorpii',
    mythology:
      'The scorpion that slew Orion. Antares glows red at its heart; the curved tail ends at Shaula.',
    brightestStarId: 'alp-sco',
    memberStarIds: [
      'alp-sco',
      'bet-sco',
      'del-sco',
      'eps-sco',
      'lam-sco',
      'the-sco',
    ],
    lines: [
      ['bet-sco', 'del-sco'],
      ['del-sco', 'alp-sco'],
      ['alp-sco', 'eps-sco'],
      ['eps-sco', 'lam-sco'],
      ['lam-sco', 'the-sco'],
    ],
  },
  {
    id: 'lyr',
    name: 'Lyra',
    genitive: 'Lyrae',
    mythology:
      'Orpheus’s lyre. Vega is one of the brightest summer stars and a corner of the Summer Triangle.',
    brightestStarId: 'alp-lyr',
    memberStarIds: ['alp-lyr'],
    lines: [],
  },
  {
    id: 'aql',
    name: 'Aquila',
    genitive: 'Aquilae',
    mythology:
      'The eagle of Zeus. Altair marks the bird’s head and completes the Summer Triangle with Vega and Deneb.',
    brightestStarId: 'alp-aql',
    memberStarIds: ['alp-aql'],
    lines: [],
  },
  {
    id: 'boo',
    name: 'Boötes',
    genitive: 'Boötis',
    mythology:
      'The Herdsman follows the Great Bear. Arcturus, its orange giant, is found by following the Dipper’s handle.',
    brightestStarId: 'alp-boo',
    memberStarIds: ['alp-boo'],
    lines: [],
  },
  {
    id: 'vir',
    name: 'Virgo',
    genitive: 'Virginis',
    mythology:
      'Often linked to harvest goddesses. Spica, its wheat ear, shines alone in a sparse spring sky.',
    brightestStarId: 'alp-vir',
    memberStarIds: ['alp-vir'],
    lines: [],
  },
  {
    id: 'tau',
    name: 'Taurus',
    genitive: 'Tauri',
    mythology:
      'The Bull faces Orion. Aldebaran is the fiery eye in the V of the Hyades.',
    brightestStarId: 'alp-tau',
    memberStarIds: ['alp-tau'],
    lines: [],
  },
  {
    id: 'aur',
    name: 'Auriga',
    genitive: 'Aurigae',
    mythology:
      'The Charioteer wears Capella, a bright golden star high in winter northern skies.',
    brightestStarId: 'alp-aur',
    memberStarIds: ['alp-aur'],
    lines: [],
  },
  {
    id: 'gem',
    name: 'Gemini',
    genitive: 'Geminorum',
    mythology:
      'The twin brothers Castor and Pollux stand side by side through winter evenings.',
    brightestStarId: 'bet-gem',
    memberStarIds: ['alp-gem', 'bet-gem'],
    lines: [
      ['alp-gem', 'bet-gem'],
    ],
  },
  {
    id: 'peg',
    name: 'Pegasus',
    genitive: 'Pegasi',
    mythology:
      'The winged horse. The Great Square of Pegasus is a fall landmark near the meridian.',
    brightestStarId: 'alp-and',
    memberStarIds: [
      'alp-and',
      'bet-peg',
      'alp-peg',
      'gam-peg',
    ],
    lines: [
      ['alp-and', 'bet-peg'],
      ['bet-peg', 'alp-peg'],
      ['alp-peg', 'gam-peg'],
      ['gam-peg', 'alp-and'],
    ],
  },
  {
    id: 'cma',
    name: 'Canis Major',
    genitive: 'Canis Majoris',
    mythology:
      'Orion’s greater hunting dog. Sirius, the Dog Star, is the brightest star in the night sky.',
    brightestStarId: 'alp-cma',
    memberStarIds: ['alp-cma'],
    lines: [],
  },
  {
    id: 'cru',
    name: 'Crux',
    genitive: 'Crucis',
    mythology:
      'The Southern Cross (Crux del Sur) — the smallest constellation, but a southern-sky landmark on flags from Australia to Brazil. Follow its long axis to find the south celestial pole.',
    brightestStarId: 'alp-cru',
    memberStarIds: [
      'alp-cru',
      'bet-cru',
      'gam-cru',
      'del-cru',
    ],
    lines: [
      ['gam-cru', 'alp-cru'],
      ['bet-cru', 'del-cru'],
      ['alp-cru', 'bet-cru'],
      ['alp-cru', 'del-cru'],
    ],
  },
];

export const constellationsById = Object.fromEntries(
  constellations.map((constellation) => [constellation.id, constellation]),
);
