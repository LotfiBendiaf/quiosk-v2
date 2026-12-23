import 'server-only';
import { APIError, betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { getDb } from './db';
import { z } from 'zod';
import { Resend } from 'resend';
import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const emailConfig = z
  .object({ RESEND_API_KEY: z.string().min(1), EMAIL_FROM: z.email() })
  .safeParse(process.env);
async function sendEmail(to: string, subject: string, url: string) {
  if (!emailConfig.success) {
    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.AUTH_DEV_MAILBOX === '1'
    ) {
      const directory = join(process.cwd(), '.auth-dev-mailbox');
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await appendFile(
        join(directory, 'messages.jsonl'),
        `${JSON.stringify({ to, subject, url, createdAt: new Date().toISOString() })}\n`,
        { mode: 0o600 },
      );
      return;
    }
    throw new Error('Service de courriel indisponible');
  }
  const { error } = await new Resend(
    emailConfig.data.RESEND_API_KEY,
  ).emails.send({
    from: emailConfig.data.EMAIL_FROM,
    to,
    subject,
    text: `Ouvrez ce lien pour continuer : ${url}`,
  });
  if (error) throw new Error('Envoi du courriel impossible');
}
export function getAuth() {
  const baseURL = z.url().parse(process.env.BETTER_AUTH_URL);
  const secret = z.string().min(32).parse(process.env.BETTER_AUTH_SECRET);
  return betterAuth({
    database: prismaAdapter(getDb(), { provider: 'postgresql' }),
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const user = await getDb().user.findUnique({
              where: { id: session.userId },
              select: { accountStatus: true },
            });
            if (!user || user.accountStatus !== 'ACTIVE') {
              throw new APIError('FORBIDDEN', {
                message: 'Ce compte est suspendu.',
              });
            }
          },
        },
      },
    },
    baseURL,
    secret,
    trustedOrigins: [baseURL],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) =>
        sendEmail(user.email, 'Réinitialiser votre mot de passe Quiosk', url),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) =>
        sendEmail(user.email, 'Vérifiez votre adresse Quiosk', url),
    },
    rateLimit: { enabled: true, window: 60, max: 10 },
    advanced: { useSecureCookies: process.env.NODE_ENV === 'production' },
  });
}
