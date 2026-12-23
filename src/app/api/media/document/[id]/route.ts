import { getCurrentUser } from '@/server/authorization';
import { mediaClient } from '@/server/cloudinary';
import { readingAccess } from '@/server/reading-access';
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  const access = await readingAccess(
    id,
    query.get('issue') || '',
    (await getCurrentUser())?.id,
    query.has('preview'),
  );
  if ('error' in access) return new Response(access.error, { status: access.error === 'publication' ? 404 : access.error === 'document' ? 404 : access.error === 'login' ? 401 : 403 });
  const asset = access.asset;
  if (asset.deliveryType !== 'authenticated' || asset.format !== 'pdf')
    return new Response(null, { status: 502 });
  const url = mediaClient().url(asset.publicId, {
    resource_type: 'image',
    type: 'authenticated',
    format: 'pdf',
    sign_url: true,
    secure: true,
  });
  const remote = await fetch(url, { cache: 'no-store' });
  if (!remote.ok) return new Response(null, { status: 502 });
  return new Response(remote.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Cache-Control': 'private, no-store',
      'Content-Disposition': 'inline; filename="lecture.pdf"',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
