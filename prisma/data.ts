import { ExtensionId, PointTypeId } from './generated/client';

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
  name: string;
  extension: ExtensionId;
  ARequires: ExtensionId[];
  BRequires: ExtensionId[];
}[] = [
  {
    name: 'Olympia',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Ephesos',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Gizah',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Babylon',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Alexandria',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Halikarnassos',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Rhodos',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Byzantium',
    extension: ExtensionId.VANILLA,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Petra',
    extension: ExtensionId.CITIES,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Manneken Pis',
    extension: ExtensionId.WONDER_PACK,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },

  {
    name: 'Abu Simbel',
    extension: ExtensionId.WONDER_PACK,
    ARequires: [ExtensionId.VANILLA, ExtensionId.LEADER],
    BRequires: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    name: 'Stonehenge',
    extension: ExtensionId.WONDER_PACK,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    name: 'The Great Wall',
    extension: ExtensionId.WONDER_PACK,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Roma',
    extension: ExtensionId.LEADER,
    ARequires: [ExtensionId.VANILLA, ExtensionId.LEADER],
    BRequires: [ExtensionId.VANILLA, ExtensionId.LEADER],
  },
  {
    name: 'Ur',
    extension: ExtensionId.EDIFICE,
    ARequires: [ExtensionId.VANILLA, ExtensionId.EDIFICE],
    BRequires: [ExtensionId.VANILLA, ExtensionId.EDIFICE],
  },
  {
    name: 'Carthage',
    extension: ExtensionId.EDIFICE,
    ARequires: [ExtensionId.VANILLA],
    BRequires: [ExtensionId.VANILLA],
  },
  {
    name: 'Siracusa',
    extension: ExtensionId.ARMADA,
    ARequires: [ExtensionId.VANILLA, ExtensionId.ARMADA],
    BRequires: [ExtensionId.VANILLA, ExtensionId.ARMADA],
  },
];

export const POINT_TYPES: {
  id: PointTypeId;
  name: string;
  order: number;
  color: string;
  tw_color: string; // ?? Keep it ? (pas utilisé lors du seeding)
  extensionId: ExtensionId;
}[] = [
  {
    id: PointTypeId.WONDER,
    name: 'Merveille',
    order: 0,
    color: '#FAC866',
    tw_color: 'wonder',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.COIN,
    name: 'Pièce',
    order: 1,
    color: '#FFF000',
    tw_color: 'coin',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.LAND_WAR,
    name: 'Militaire',
    order: 2,
    color: '#C8181E',
    tw_color: 'war',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.ARMADA_WAR,
    name: 'Militaire Armada',
    order: 3,
    color: '#2B18C8',
    tw_color: 'war-naval',
    extensionId: ExtensionId.ARMADA,
  },
  {
    id: PointTypeId.COMMERCE,
    name: 'Commerce',
    order: 4,
    color: '#FFB810',
    tw_color: 'commerce',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.CIVIL,
    name: 'Civil',
    order: 5,
    color: '#0076B4',
    tw_color: 'civil',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.SCIENTIST,
    name: 'Scientifique',
    order: 6,
    color: '#00924A',
    tw_color: 'scientist',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.GUILD,
    name: 'Guilde',
    order: 7,
    color: '#644888',
    tw_color: 'guild',
    extensionId: ExtensionId.VANILLA,
  },
  {
    id: PointTypeId.LEADER,
    name: 'Leader',
    order: 8,
    color: '#E5E5E5',
    tw_color: 'leader',
    extensionId: ExtensionId.LEADER,
  },
  {
    id: PointTypeId.CITIES,
    name: 'Cities',
    order: 9,
    color: '#575759',
    tw_color: 'citie',
    extensionId: ExtensionId.CITIES,
  },
  {
    id: PointTypeId.ARMADA,
    name: 'Armada',
    order: 10,
    color: '#48A0C8',
    tw_color: 'naval',
    extensionId: ExtensionId.ARMADA,
  },
  {
    id: PointTypeId.EDIFICE,
    name: 'Edifice',
    order: 11,
    extensionId: ExtensionId.EDIFICE,
    color: '#00C9B4',
    tw_color: 'edifice',
  },
  {
    id: PointTypeId.GRAND_PROJECT,
    name: 'Grand Projet',
    order: 12,
    extensionId: ExtensionId.GRAND_PROJECT,
    color: '#3C5A00',
    tw_color: 'grand-projet',
  },
  {
    id: PointTypeId.BABEL,
    name: 'Babel',
    order: 13,
    extensionId: ExtensionId.BABEL,
    color: '#52A000',
    tw_color: 'babel',
  },
];
