import { Badge } from '@/components/ui/badge';
import { fr } from '@/lib/i18n/fr';
import type { AccessClass, AccountStatus, ApprovalStatus, OrderStatus, PassPlan, PublicationStatus, PublicationType, Role } from '@/generated/prisma/client';

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'information' | 'brand';
function Status({ label, tone }: { label: string; tone: Tone }) { return <Badge variant={tone}>{label}</Badge>; }
export const PublicationStatusBadge = ({ value }: { value: PublicationStatus }) => <Status label={fr.publicationStatus[value]} tone={{ DRAFT: 'neutral', IN_REVIEW: 'warning', PUBLISHED: 'success', ARCHIVED: 'neutral' }[value] as Tone} />;
export const PublicationTypeBadge = ({ value }: { value: PublicationType }) => <Status label={fr.publicationType[value]} tone="brand" />;
export const AccountStatusBadge = ({ value }: { value: AccountStatus }) => <Status label={fr.accountStatus[value]} tone={value === 'ACTIVE' ? 'success' : 'danger'} />;
export const AuthorApprovalBadge = ({ value }: { value: ApprovalStatus }) => <Status label={fr.approvalStatus[value]} tone={value === 'APPROVED' ? 'success' : value === 'REJECTED' ? 'danger' : 'warning'} />;
export const UserRoleBadge = ({ value }: { value: Role }) => <Status label={fr.role[value]} tone={value === 'ADMIN' ? 'brand' : 'neutral'} />;
export const OrderStatusBadge = ({ value }: { value: OrderStatus }) => <Status label={fr.orderStatus[value]} tone={value === 'CONFIRMED' ? 'success' : value === 'CANCELLED' ? 'danger' : 'warning'} />;
export const AccessClassBadge = ({ value }: { value: AccessClass }) => <Status label={fr.accessClass[value]} tone={value === 'FREE' ? 'success' : 'brand'} />;
export const EmailVerificationBadge = ({ value }: { value: boolean }) => <Status label={fr.emailVerification[String(value) as 'true' | 'false']} tone={value ? 'success' : 'warning'} />;
export const PassPlanBadge = ({ value }: { value: PassPlan }) => <Status label={fr.passPlan[value]} tone="brand" />;
