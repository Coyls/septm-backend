import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { EXTENSIONS, POINT_TYPES, SIDES, WONDERS } from './data';
import { PrismaClient } from '../src/generated/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const extensions = EXTENSIONS.map((e) => {
    return prisma.extension.upsert({
      where: { id: e.id },
      update: {},
      create: {
        id: e.id,
        name: e.name,
      },
    });
  });

  const wonders = WONDERS.map((wonder) => {
    return prisma.wonder.upsert({
      where: { id: wonder.id },
      update: {},
      create: {
        id: wonder.id,
        name: wonder.name,
        extension: {
          connect: {
            id: wonder.extension,
          },
        },
      },
    });
  });

  const wonderSides = WONDERS.map((wonder) => {
    return SIDES.map((side) => {
      return prisma.wonderSide.upsert({
        where: {
          wonderId_side: {
            wonderId: wonder.id,
            side: side,
          },
        },
        update: {},
        create: {
          wonder: {
            connect: {
              id: wonder.id,
            },
          },
          side: side,
          requires: {
            create: wonder[side].map((extensionId) => ({ extensionId })),
          },
        },
      });
    });
  }).flat();

  const pointTypes = POINT_TYPES.map((pointType) => {
    return prisma.pointType.upsert({
      where: { id: pointType.id },
      update: {},
      create: {
        id: pointType.id,
        name: pointType.name,
        order: pointType.order,
        color: pointType.color,
        extension: {
          connect: {
            id: pointType.extensionId,
          },
        },
      },
    });
  });

  const seedingResult = await prisma.$transaction([
    ...extensions,
    ...wonders,
    ...wonderSides,
    ...pointTypes,
  ]);

  console.log(seedingResult);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
