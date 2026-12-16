import 'server-only';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { getDb } from './db';
import { z } from 'zod';
import { Resend } from 'resend';
const emailConfig = z.object({ RESEND_API_KEY: z.string().min(1), EMAIL_FROM: z.email() }).safeParse(process.env);
async function sendEmail(to: string, subject: string, url: string) {
  if (!emailConfig.success) throw new Error('Service de courriel indisponible');
  const { error } = await new Resend(emailConfig.data.RESEND_API_KEY).emails.send({ from: emailConfig.data.EMAIL_FROM, to, subject, text: `Ouvrez ce lien pour continuer : ${url}` });
  if (error) throw new Error('Envoi du courriel impossible');
}
export function getAuth() {
  const baseURL = z.url().parse(process.env.BETTER_AUTH_URL);
  const secret = z.string().min(32).parse(process.env.BETTER_AUTH_SECRET);
  return betterAuth({
  database: prismaAdapter(getDb(), { provider: 'postgresql' }),
  baseURL, secret, trustedOrigins: [baseURL],
  emailAndPassword: { enabled: true, minPasswordLength: 12, requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => sendEmail(user.email, 'Réinitialiser votre mot de passe Quiosk', url) },
  emailVerification: { sendOnSignUp: true, sendVerificationEmail: async ({ user, url }) => sendEmail(user.email, 'Vérifiez votre adresse Quiosk', url) },
  rateLimit: { enabled: true, window: 60, max: 10 },
  advanced: { useSecureCookies: process.env.NODE_ENV === 'production' },
  });
}
