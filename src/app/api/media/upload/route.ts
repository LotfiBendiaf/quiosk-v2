import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
import { mediaClient } from '@/server/cloudinary';
export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user.emailVerified || !['AUTHOR', 'ADMIN'].includes(user.role))
    return Response.json({ error: 'Accès interdit' }, { status: 403 });
  if (user.role === 'AUTHOR') {
    const profile = await getDb().authorProfile.findUnique({
      where: { userId: user.id },
      select: { approvalStatus: true },
    });
    if (profile?.approvalStatus !== 'APPROVED')
      return Response.json({ error: 'Auteur non approuvé' }, { status: 403 });
  }
  const data = await request.formData();
  const file = data.get('file');
  const kind = data.get('kind');
  if (
    !(file instanceof File) ||
    !['cover', 'author', 'document', 'preview'].includes(String(kind))
  )
    return Response.json({ error: 'Fichier invalide' }, { status: 400 });
  const pdf = kind === 'document' || kind === 'preview';
  if (
    file.size > (pdf ? 50 : 10) * 1024 * 1024 ||
    (pdf
      ? file.type !== 'application/pdf'
      : !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
  )
    return Response.json(
      { error: 'Format ou taille invalide' },
      { status: 400 },
    );
  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<{
    public_id: string;
    resource_type: string;
    type: string;
    format: string;
    secure_url: string;
  }>((resolve, reject) => {
    const stream = mediaClient().uploader.upload_stream(
      {
        folder: `quiosk/${process.env.APP_ENV === 'uat' ? 'uat' : process.env.APP_ENV === 'production' ? 'production' : 'development'}/${user.id}`,
        resource_type: pdf ? 'image' : 'image',
        type: pdf ? 'authenticated' : 'upload',
        format: pdf ? 'pdf' : undefined,
        access_mode: pdf ? 'authenticated' : undefined,
      },
      (error, result) => (error ? reject(error) : resolve(result as never)),
    );
    stream.end(bytes);
  });
  const asset = await getDb().mediaAsset.create({
    data: {
      publicId: result.public_id,
      resourceType: result.resource_type,
      deliveryType: result.type,
      format: result.format,
      ownerId: user.id,
      purpose: String(kind),
    },
  });
  return Response.json({ id: asset.id, url: pdf ? null : result.secure_url });
}
