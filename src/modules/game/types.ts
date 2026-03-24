import type { Side, WonderId } from 'prisma/generated/enums';

export type CreateGamePlayerInput = {
  userId: string | undefined;
  email: string | undefined;
  name: string;
  wonderId: WonderId;
  wonderSide: Side;
};
