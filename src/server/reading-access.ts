import 'server-only';
import { getDb } from './db';
import { publicEditionWhere } from './edition-policy';

export async function readingAccess(
  id: string,
  issueId: string,
  userId: string | undefined,
  preview = false,
) {
  const db = getDb();
  const publication = await db.publication.findUnique({
    where: { id },
    include: { documentAsset: true, previewAsset: true },
  });
  if (!publication || publication.status !== 'PUBLISHED') return { error: 'publication' as const };
  const issue = issueId
    ? await db.publicationIssue.findFirst({
        where: { id: issueId, publicationId: id, ...publicEditionWhere() },
        include: { documentAsset: true, previewAsset: true },
      })
    : null;
  if (issueId && !issue) return { error: 'publication' as const };
  const content = issue || publication;
  if (preview)
    return content.previewAsset &&
      content.previewAsset.id !== content.documentAsset?.id
      ? { asset: content.previewAsset, full: false }
      : { error: 'document' as const };
  if (!content.documentAsset || content.documentAsset.format !== 'pdf' || content.documentAsset.deliveryType !== 'authenticated' || content.documentAsset.resourceType !== 'image') return { error: 'document' as const };
  if (content.accessClass === 'FREE')
    return { asset: content.documentAsset, full: true };
  if (!userId) return { error: 'login' as const };
  const owned = await db.readingEntitlement.count({
    where: {
      userId,
      ...(issue ? { issueId } : { publicationId: id, issueId: null }),
    },
  });
  if (owned) return { asset: content.documentAsset, full: true };
  if (!content.subscriptionEligible) return { error: 'purchase' as const };
  const subscription = await db.passSubscription.findFirst({
    where: {
      userId,
      startsAt: { lte: new Date() },
      expiresAt: { gt: new Date() },
    },
    orderBy: { startsAt: 'desc' },
  });
  if (!subscription) return { error: 'purchase' as const };
  const contentId = issue ? `issue:${issueId}` : `publication:${id}`;
  if (subscription.plan === 'DECOUVERTE') {
    // Serialize quota decisions per subscription, including simultaneous requests.
    const allowed = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "PassSubscription" WHERE id = ${subscription.id} FOR UPDATE`;
      const existing = await tx.passReading.findUnique({
        where: {
          subscriptionId_contentId: {
            subscriptionId: subscription.id,
            contentId,
          },
        },
      });
      if (existing) return true;
      const count = await tx.passReading.count({
        where: { subscriptionId: subscription.id },
      });
      if (count >= 20) return false;
      await tx.passReading.create({
        data: { subscriptionId: subscription.id, contentId },
      });
      return true;
    });
    if (!allowed) return { error: 'purchase' as const };
  }
  return { asset: content.documentAsset, full: true };
}
