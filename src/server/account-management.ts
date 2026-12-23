import 'server-only';
import { Prisma } from '@/generated/prisma/client';
import { getDb } from './db';

export class ManagementError extends Error {}

/** Serializable transactions plus a shared transaction advisory lock serialize privileged changes. */
export async function managementTransaction<T>(
  run: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return getDb().$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(450045)::text`;
      return run(tx);
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function requireMutableAdmin(
  tx: Prisma.TransactionClient,
  actorId: string,
) {
  const actor = await tx.user.findUnique({
    where: { id: actorId },
    select: { role: true, accountStatus: true, emailVerified: true },
  });
  if (
    actor?.role !== 'ADMIN' ||
    actor.accountStatus !== 'ACTIVE' ||
    !actor.emailVerified
  )
    throw new ManagementError('Accès administrateur refusé.');
}
