import 'server-only';
import { getDb } from './db';
export async function validateMedia(
  userId: string,
  ids: {
    coverAssetId?: string;
    documentAssetId?: string;
    previewAssetId?: string;
  },
) {
  const entries = [
    ['coverAssetId', 'cover'],
    ['documentAssetId', 'document'],
    ['previewAssetId', 'preview'],
  ] as const;
  const selected = entries.filter(([key]) => ids[key]);
  if (new Set(selected.map(([key]) => ids[key])).size !== selected.length)
    throw new Error('Les fichiers doivent être distincts.');
  for (const [key, purpose] of selected) {
    const asset = await getDb().mediaAsset.findUnique({
      where: { id: ids[key] },
    });
    if (
      !asset ||
      asset.ownerId !== userId ||
      asset.purpose !== purpose ||
      (purpose === 'cover'
        ? asset.deliveryType !== 'upload'
        : asset.deliveryType !== 'authenticated' || asset.format !== 'pdf')
    )
      throw new Error('Fichier non autorisé.');
  }
}
