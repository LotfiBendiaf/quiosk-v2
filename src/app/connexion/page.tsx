import {
  Container,
  EditorialHeading,
  Eyebrow,
} from '@/components/shared/design';
import { AccountForm } from '@/components/auth/account-form';
export const metadata = { title: 'Connexion' };
export default function Page() {
  return (
    <Container className="max-w-xl py-20">
      <Eyebrow>Votre espace de lecture</Eyebrow>
      <EditorialHeading className="mt-5">
        Retrouvez votre <em className="text-champagne">Salon.</em>
      </EditorialHeading>
      <AccountForm mode="login" />
    </Container>
  );
}
