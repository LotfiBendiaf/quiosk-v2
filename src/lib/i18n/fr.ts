import type { AccessClass, AccountStatus, ApprovalStatus, OrderStatus, PassPlan, PublicationStatus, PublicationType, Role } from '@/generated/prisma/client';

export const fr = {
  publicationStatus: { DRAFT: 'Brouillon', IN_REVIEW: 'En révision', PUBLISHED: 'Publiée', ARCHIVED: 'Archivée' } satisfies Record<PublicationStatus, string>,
  publicationType: { BOOK: 'Livre', MAGAZINE: 'Magazine', PRESS: 'Presse' } satisfies Record<PublicationType, string>,
  role: { READER: 'Lecteur', AUTHOR: 'Auteur', ADMIN: 'Administrateur' } satisfies Record<Role, string>,
  accountStatus: { ACTIVE: 'Actif', SUSPENDED: 'Suspendu' } satisfies Record<AccountStatus, string>,
  approvalStatus: { PENDING: 'En attente', APPROVED: 'Approuvé', REJECTED: 'Refusé' } satisfies Record<ApprovalStatus, string>,
  orderStatus: { PENDING: 'En attente de paiement', CONFIRMED: 'Confirmée', CANCELLED: 'Annulée' } satisfies Record<OrderStatus, string>,
  accessClass: { FREE: 'Gratuit', PAID: 'Payant' } satisfies Record<AccessClass, string>,
  passPlan: { DECOUVERTE: 'Pass Découverte', ILLIMITE: 'Pass Illimité' } satisfies Record<PassPlan, string>,
  emailVerification: { true: 'Vérifié', false: 'Non vérifié' } as const,
};

const auditActions: Record<string, string> = {
  PUBLICATION_CREATED: 'Publication créée', PUBLICATION_UPDATED: 'Publication modifiée',
  EDITION_CREATED: 'Édition créée', EDITION_UPDATED: 'Édition modifiée',
  CONFIRM_PAYMENT: 'Paiement confirmé', AUTHOR_APPROVED: 'Candidature approuvée',
  AUTHOR_REJECTED: 'Candidature refusée', ACCOUNT_SUSPENDED: 'Compte suspendu',
  ACCOUNT_RESTORED: 'Compte réactivé', CATEGORY_CREATED: 'Catégorie créée',
  CATEGORY_UPDATED: 'Catégorie modifiée', CATEGORY_DELETED: 'Catégorie supprimée',
  PUBLISHER_CREATED: 'Éditeur créé', PUBLISHER_UPDATED: 'Éditeur modifié',
  PUBLISHER_DELETED: 'Éditeur supprimé',
};
export const auditEntityLabels: Record<string, string> = {
  Publication: 'Publication', PublicationIssue: 'Édition', AuthorProfile: 'Auteur',
  User: 'Utilisateur', PurchaseOrder: 'Commande', Category: 'Catégorie', Publisher: 'Éditeur',
};
export function auditActionLabel(action: string, entityType: string, metadata?: unknown) {
  if (action === 'STATUS_CHANGED') {
    const target = metadata && typeof metadata === 'object' && 'to' in metadata ? String(metadata.to) : '';
    if (target === 'PUBLISHED') return entityType === 'PublicationIssue' ? 'Édition publiée' : 'Publication publiée';
    if (target === 'ARCHIVED') return entityType === 'PublicationIssue' ? 'Édition archivée' : 'Publication archivée';
    return 'Statut modifié';
  }
  return auditActions[action] ?? 'Action administrative';
}
export const businessDate = (value: Date) => new Intl.DateTimeFormat('fr-DZ', { dateStyle: 'medium', timeZone: 'Africa/Algiers' }).format(value);
export const amountDA = (minor: number) => `${new Intl.NumberFormat('fr-DZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(minor / 100)} DA`;
