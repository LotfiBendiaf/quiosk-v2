import { z } from 'zod';
import { isTrustedCover, priceToMinor } from './publication-input';
export const editionSchema = z
  .object({
    id: z.string().max(128).optional(),
    version: z.string().datetime().optional(),
    publicationId: z.string().min(1),
    issueNumber: z.string().trim().min(1).max(80),
    editionLabel: z.string().trim().max(160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(120),
    editionDate: z.iso.date(),
    description: z.string().trim().max(10000),
    coverImage: z
      .string()
      .trim()
      .refine(isTrustedCover, 'Couverture non approuvée.'),
    coverAssetId: z.string().optional(),
    documentAssetId: z.string().optional(),
    previewAssetId: z.string().optional(),
    accessClass: z.enum(['FREE', 'PAID']),
    priceDzd: z
      .string()
      .refine((v) => priceToMinor(v) !== null, 'Prix DZD invalide.'),
    currency: z.literal('DZD'),
  })
  .superRefine((v, ctx) => {
    const minor = priceToMinor(v.priceDzd);
    if (v.accessClass === 'PAID' && (!minor || minor <= 0))
      ctx.addIssue({
        code: 'custom',
        path: ['priceDzd'],
        message: 'Prix positif requis.',
      });
    if (v.accessClass === 'FREE' && minor !== 0)
      ctx.addIssue({
        code: 'custom',
        path: ['priceDzd'],
        message: 'Un numéro gratuit ne peut avoir de prix.',
      });
  });
