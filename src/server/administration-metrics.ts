import { getDb } from '@/server/db';

export function periodWindow(days: number, now = new Date()) {
  const period = [7, 30, 90].includes(days) ? days : 30;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const end = new Date(`${today}T23:00:00.000Z`);
  const start = new Date(end.getTime() - period * 86400000);
  return { period, start, end };
}

export async function dashboardMetrics(days: number) {
  const { period, start, end } = periodWindow(days);
  const db = getDb();
  const [publications, users, authors, orders, subscriptions, operations, readings] = await Promise.all([
    db.publication.findMany({ select: { id: true, title: true, type: true, status: true } }),
    db.user.findMany({ select: { id: true, createdAt: true } }),
    db.authorProfile.count({ where: { approvalStatus: 'APPROVED' } }),
    db.purchaseOrder.findMany({ where: { status: 'CONFIRMED', confirmedAt: { gte: start, lte: end }, NOT: { paymentVerification: { startsWith: 'UAT-SIMULATED:' } } }, select: { id: true, userId: true, publicationId: true, issue: { select: { publicationId: true } }, plan: true, amountMinor: true, confirmedAt: true } }),
    db.passSubscription.count({ where: { expiresAt: { gt: new Date() } } }),
    db.auditLog.findMany({ take: 8, orderBy: { createdAt: 'desc' }, select: { id: true, action: true, entityType: true, createdAt: true } }),
    db.readingProgress.findMany({ select: { publicationId: true, updatedAt: true } }),
  ]);
  const buckets = Array.from({ length: period }, (_, i) => {
    const date = new Date(start.getTime() + i * 86400000);
    return { date: date.toISOString().slice(0, 10), publication: 0, pass: 0, registrations: 0 };
  });
  const byDay = new Map(buckets.map((b) => [b.date, b]));
  const dayKey = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  for (const order of orders) {
    const bucket = order.confirmedAt && byDay.get(dayKey(order.confirmedAt));
    if (bucket) bucket[order.plan ? 'pass' : 'publication'] += order.amountMinor / 100;
  }
  for (const user of users) { const bucket = byDay.get(dayKey(user.createdAt)); if (bucket) bucket.registrations++; }
  const status = Object.fromEntries(['PUBLISHED', 'DRAFT', 'IN_REVIEW', 'ARCHIVED'].map((key) => [key, publications.filter((p) => p.status === key).length]));
  const types = Object.fromEntries(['BOOK', 'MAGAZINE', 'PRESS'].map((key) => [key, publications.filter((p) => p.type === key).length]));
  return { period, publications, users: users.length, authors, orders, subscriptions, operations, readings, buckets, status, types };
}
