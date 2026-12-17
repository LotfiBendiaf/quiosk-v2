import { AuthPage } from '@/components/auth/auth-page';
export const metadata = { title: 'Connexion' };
export default function Page() {
  return <AuthPage mode="login" />;
}
