import { ExtensionId } from 'prisma/generated/client';

export function withVanillaExtension(
  extensionIds: ExtensionId[],
): ExtensionId[] {
  return Array.from(
    new Set<ExtensionId>([ExtensionId.VANILLA, ...extensionIds]),
  );
}
