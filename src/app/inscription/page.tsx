import {
  Container,
  EditorialHeading,
  Eyebrow,
} from '@/components/shared/design';
import { AccountForm } from '@/components/auth/account-form';
export const metadata = { title: 'Inscription' };
export default function Page() {
  return (
    <Container className="max-w-xl py-20">
      <Eyebrow>Bienvenue chez Quiosk</Eyebrow>
      <EditorialHeading className="mt-5">
        Ouvrez votre <em className="text-champagne">Salon.</em>
      </EditorialHeading>
      <AccountForm mode="register" />
    </Container>
  );
}
