import { createOrder } from '@/app/(storefront)/commande/actions';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
import { formatCurrency } from '@/data/catalog';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  PublicationCover,
} from '@/components/shared/design';
export const instant = false;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; editionSlug: string }>;
}) {
  await connection();
  const { slug, editionSlug } = await params;
  if (!slugPattern.test(slug) || !slugPattern.test(editionSlug)) notFound();
  const issue = await getDb().publicationIssue.findFirst({
    where: {
      slug: editionSlug,
      ...publicEditionWhere(),
      publication: {
        slug,
        status: 'PUBLISHED',
        type: { in: ['MAGAZINE', 'PRESS'] },
      },
    },
    include: { publication: true, previewAsset: true },
  });
  if (!issue) notFound();
  return (
    <Container className="py-16">
      <nav className="mb-8 text-sm">
        <Link href={`/publications/${slug}`}>{issue.publication.title}</Link> /{' '}
        {issue.editionLabel || issue.issueNumber}
      </nav>
      <div className="grid gap-10 md:grid-cols-[320px_minmax(0,1fr)]">
        <PublicationCover
          title={issue.editionLabel || issue.issueNumber}
          image={issue.coverImage || issue.publication.coverImage}
        />
        <div>
          <Eyebrow>
            Numéro {issue.issueNumber} ·{' '}
            {issue.editionDate.toLocaleDateString('fr-DZ')}
          </Eyebrow>
          <EditorialHeading className="mt-4">
            {issue.editionLabel || issue.publication.title}
          </EditorialHeading>
          <p className="mt-6">{issue.description}</p>
          <p className="mt-8">
            {issue.accessClass === 'FREE'
              ? 'Accès gratuit'
              : formatCurrency(issue.priceMinor!)}
          </p>
          <div className="mt-5 flex gap-4">
            {issue.previewAsset && <Link
              className="underline"
              href={`/lire/${issue.publicationId}?issue=${issue.id}&preview=1`}
            >
              Lire l’extrait
            </Link>}
            <Link
              className="underline"
              href={`/lire/${issue.publicationId}?issue=${issue.id}`}
            >
              Lire
            </Link>
            {issue.accessClass === 'PAID' && (
              <form action={createOrder}>
                <input
                  type="hidden"
                  name="publicationId"
                  value={issue.publicationId}
                />
                <input type="hidden" name="issueId" value={issue.id} />
                <button className="underline">Commander</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}
