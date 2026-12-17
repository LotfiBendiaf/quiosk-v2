import type { PublicationStatus } from '@/generated/prisma/client';

/** DRAFT → IN_REVIEW; IN_REVIEW → DRAFT|PUBLISHED; PUBLISHED → ARCHIVED; ARCHIVED → DRAFT. */
export const allowedTransitions: Record<
  PublicationStatus,
  PublicationStatus[]
> = {
  DRAFT: ['IN_REVIEW'],
  IN_REVIEW: ['DRAFT', 'PUBLISHED'],
  PUBLISHED: ['ARCHIVED'],
  ARCHIVED: ['DRAFT'],
};
export function canTransition(from: PublicationStatus, to: PublicationStatus) {
  return allowedTransitions[from].includes(to);
}
