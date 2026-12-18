import type {
  AccessClass,
  PublicationStatus,
  PublicationType,
} from '@/generated/prisma/client';

export function isEditionPublicationReady(
  issue: {
    issueNumber: string;
    slug: string;
    editionLabel: string | null;
    description: string | null;
    coverImage: string | null;
    accessClass: AccessClass;
    priceMinor: number | null;
    currency: string | null;
  },
  parent: {
    type: PublicationType;
    status: PublicationStatus;
    coverImage: string;
  },
): boolean {
  return (
    parent.status === 'PUBLISHED' &&
    parent.type !== 'BOOK' &&
    !!issue.issueNumber.trim() &&
    !!issue.slug.trim() &&
    !!issue.editionLabel?.trim() &&
    !!issue.description?.trim() &&
    !!(issue.coverImage?.trim() || parent.coverImage.trim()) &&
    (issue.accessClass === 'FREE'
      ? issue.priceMinor === null && issue.currency === null
      : parent.type === 'MAGAZINE' &&
        issue.priceMinor !== null &&
        issue.priceMinor > 0 &&
        issue.currency === 'DZD')
  );
}
