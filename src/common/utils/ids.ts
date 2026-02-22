import { nanoid } from 'nanoid';
import { DEFAULT_ID_SIZE } from 'src/config/constants/id.consts';

export const generateId = (size?: number) => nanoid(size ?? DEFAULT_ID_SIZE);
