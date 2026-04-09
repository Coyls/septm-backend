import {
  ExtensionId,
  PointTypeId,
  Side,
  WonderId,
} from '../src/generated/client';

export const SIDES: Side[] = [Side.A, Side.B];

export const EXTENSIONS: { id: ExtensionId; name: string }[] = [
  {
    id: ExtensionId.VANILLA,
    name: 'Vanilla',
  },
  {
    id: ExtensionId.LEADER,
    name: 'Leader',
  },
  {
    id: ExtensionId.CITIES,
    name: 'Cities',
  },
  {
    id: ExtensionId.ARMADA,
    name: 'Armada',
  },
  {
    id: ExtensionId.EDIFICE,
    name: 'Edifice',
  },
  {
    id: ExtensionId.GRAND_PROJECT,
    name: 'Grand Projet',
  },
  {
    id: ExtensionId.BABEL,
    name: 'Babel',
  },
  {
    id: ExtensionId.WONDER_PACK,
    name: 'Wonder Pack',
  },
];

export const WONDERS: {
  id: WonderId;
  name: string;
  extension: ExtensionId;
  [Side.A]: ExtensionId[];
  [Side.B]: ExtensionId[];
}[] = [
  {
    id: WonderId.OLYMPIA,
    name: 'Olympia',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.EPHESOS,
    name: 'Ephesos',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.GIZAH,
    name: 'Gizah',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.BABYLON,
    name: 'Babylon',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.ALEXANDRIA,
    name: 'Alexandria',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.HALIKARNASSOS,
    name: 'Halikarnassos',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.RHODOS,
    name: 'Rhodos',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.BYZANTIUM,
    name: 'Byzantium',
    extension: ExtensionId.VANILLA,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.PETRA,
    name: 'Petra',
    extension: ExtensionId.CITIES,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.MANNEKEN_PIS,
    name: 'Manneken Pis',
    extension: ExtensionId.WONDER_PACK,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.ABU_SIMBEL,
    name: 'Abu Simbel',
    extension: ExtensionId.WONDER_PACK,
    [Side.A]: [ExtensionId.VANILLA, ExtensionId.LEADER],
    [Side.B]: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    id: WonderId.STONEHENGE,
    name: 'Stonehenge',
    extension: ExtensionId.WONDER_PACK,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    id: WonderId.THE_GREAT_WALL,
    name: 'The Great Wall',
    extension: ExtensionId.WONDER_PACK,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.ROMA,
    name: 'Roma',
    extension: ExtensionId.LEADER,
    [Side.A]: [ExtensionId.VANILLA, ExtensionId.LEADER],
    [Side.B]: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    id: WonderId.UR,
    name: 'Ur',
    extension: ExtensionId.EDIFICE,
    [Side.A]: [ExtensionId.VANILLA, ExtensionId.EDIFICE],
    [Side.B]: [ExtensionId.VANILLA, ExtensionId.EDIFICE],
  },
  {
    id: WonderId.CARTHAGE,
    name: 'Carthage',
    extension: ExtensionId.EDIFICE,
    [Side.A]: [ExtensionId.VANILLA],
    [Side.B]: [ExtensionId.VANILLA],
  },
  {
    id: WonderId.SIRACUSA,
    name: 'Siracusa',
    extension: ExtensionId.ARMADA,
    [Side.A]: [ExtensionId.VANILLA, ExtensionId.ARMADA],
    [Side.B]: [ExtensionId.VANILLA, ExtensionId.ARMADA],
  },
];

export const POINT_TYPES: {
  id: PointTypeId;
  name: string;
  order: number;
  color: string;
  twColor: string; // ?? Should it be kept? (not used during seeding)
  extensionId: ExtensionId;
}[] = [
  {
    id: PointTypeId.WONDER,
    name: 'Merveille',
    order: 0,
    color: '#FAC866',
    twColor: 'wonder',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.COIN,
    name: 'Pièce',
    order: 1,
    color: '#FFF000',
    twColor: 'coin',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.LAND_WAR,
    name: 'Militaire',
    order: 2,
    color: '#C8181E',
    twColor: 'war',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.ARMADA_WAR,
    name: 'Militaire Armada',
    order: 3,
    color: '#2B18C8',
    twColor: 'war-naval',
    extensionId: ExtensionId.ARMADA,
  },
  {
    id: PointTypeId.COMMERCE,
    name: 'Commerce',
    order: 4,
    color: '#FFB810',
    twColor: 'commerce',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.CIVIL,
    name: 'Civil',
    order: 5,
    color: '#0076B4',
    twColor: 'civil',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.SCIENTIST,
    name: 'Scientifique',
    order: 6,
    color: '#00924A',
    twColor: 'scientist',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.GUILD,
    name: 'Guilde',
    order: 7,
    color: '#644888',
    twColor: 'guild',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.LEADER,
    name: 'Leader',
    order: 8,
    color: '#E5E5E5',
    twColor: 'leader',
    extensionId: ExtensionId.LEADER,
  },
  {
    id: PointTypeId.CITIES,
    name: 'Cities',
    order: 9,
    color: '#575759',
    twColor: 'citie',
    extensionId: ExtensionId.CITIES,
  },
  {
    id: PointTypeId.ARMADA,
    name: 'Armada',
    order: 10,
    color: '#48A0C8',
    twColor: 'naval',
    extensionId: ExtensionId.ARMADA,
  },
  {
    id: PointTypeId.EDIFICE,
    name: 'Edifice',
    order: 11,
    extensionId: ExtensionId.EDIFICE,
    color: '#00C9B4',
    twColor: 'edifice',
  },
  {
    id: PointTypeId.GRAND_PROJECT,
    name: 'Grand Projet',
    order: 12,
    extensionId: ExtensionId.GRAND_PROJECT,
    color: '#3C5A00',
    twColor: 'grand-projet',
  },
  {
    id: PointTypeId.BABEL,
    name: 'Babel',
    order: 13,
    extensionId: ExtensionId.BABEL,
    color: '#52A000',
    twColor: 'babel',
  },
];
