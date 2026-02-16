import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { EXTENSIONS, POINT_TYPES, WONDERS } from './data';
import { PrismaClient } from './generated/client';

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
      where: { name: wonder.name },
      update: {},
      create: {
        name: wonder.name,
        extension: {
          connect: {
            id: wonder.extension,
          },
        },
        A_requires: {
          connect: wonder.ARequires.map((id) => ({
            id,
          })),
        },
        B_requires: {
          connect: wonder.BRequires.map((id) => ({
            id,
          })),
        },
      },
    });
  });

  const point_types = POINT_TYPES.map((point_type) => {
    return prisma.pointType.upsert({
      where: { id: point_type.id },
      update: {},
      create: {
        id: point_type.id,
        name: point_type.name,
        order: point_type.order,
        color: point_type.color,
        extension: {
          connect: {
            id: point_type.extensionId,
          },
        },
      },
    });
  });

  await prisma.$transaction([...extensions, ...wonders, ...point_types]);

  console.log({ extensions, wonders, point_types });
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
