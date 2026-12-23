import 'server-only';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getAuth } from './auth';
import { getDb } from './db';
import { Role } from '@/generated/prisma/client';
export async function getSession() {
  await connection();
  return getAuth().api.getSession({ headers: await headers() });
}
export async function getCurrentUser() {
  const session = await getSession();
  return session
    ? getDb().user.findFirst({
        where: { id: session.user.id, accountStatus: 'ACTIVE' },
      })
    : null;
}
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  return user;
}
export async function requireRole(role: Role) {
  const user = await requireAuth();
  if (!user.emailVerified || (user.role !== role && user.role !== 'ADMIN'))
    redirect('/salon');
  return user;
}
export const requireAdmin = () => requireRole('ADMIN');
export async function requireAuthor() {
  const user = await requireAuth();
  if (!user.emailVerified || user.role !== 'AUTHOR') redirect('/salon');
  const profile = await getDb().authorProfile.findUnique({
    where: { userId: user.id },
    select: { approvalStatus: true },
  });
  if (profile?.approvalStatus !== 'APPROVED') redirect('/salon');
  return user;
}
