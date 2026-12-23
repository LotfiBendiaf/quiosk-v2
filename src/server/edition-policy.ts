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

/** A date-only edition becomes public at midnight in Africa/Algiers (UTC+1). */
export function publicEditionCutoff(now = new Date()): Date {
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return new Date(`${day}T12:00:00.000Z`);
}

export function publicEditionWhere(now = new Date()) {
  return {
    status: 'PUBLISHED' as const,
    editionDate: { lte: publicEditionCutoff(now) },
    documentAsset: { is: { format: 'pdf', deliveryType: 'authenticated', resourceType: 'image' } },
  };
}
