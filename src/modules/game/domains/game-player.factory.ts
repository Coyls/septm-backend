import { Injectable } from '@nestjs/common';
import type { Side, WonderId } from 'prisma/generated/enums';
import { CreateGamePlayerInput } from '../types';

export type GamePlayer = {
  userId: string | null;
  email: string | null;
  name: string;
  wonderId: WonderId;
  wonderSide: Side;
};

@Injectable()
export class GamePlayerFactory {
  create(input: CreateGamePlayerInput) {
    if (!input.userId && !input.email) {
      // TODO: Mettre en place des Domain Error
      throw new Error('A player must have either a userId or an email');
    }

    return {
      userId: input.userId ?? null,
      email: input.email ? input.email.trim().toLowerCase() : null,
      name: input.name.trim(),
      wonderId: input.wonderId,
      wonderSide: input.wonderSide,
    };
  }
}
