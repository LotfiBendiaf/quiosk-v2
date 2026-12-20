import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { mediaClient } from '@/server/cloudinary';
export async function GET(request: Request, {params}:{params:Promise<{id:string}>}) {
 const {id}=await params; const db=getDb(); const user=await getCurrentUser();
 const preview=new URL(request.url).searchParams.has('preview');
 const publication=await db.publication.findUnique({where:{id},include:{documentAsset:true,previewAsset:true}});
 if(!publication || publication.status!=='PUBLISHED') return new Response(null,{status:404});
 const asset=preview?publication.previewAsset:publication.documentAsset;
 if(!asset) return new Response(null,{status:404});
 if(!preview && publication.accessClass==='PAID') {
   if(!user) return new Response(null,{status:403});
   const [owned,pass]=await Promise.all([db.readingEntitlement.count({where:{userId:user.id,publicationId:id}}),db.passSubscription.count({where:{userId:user.id,expiresAt:{gt:new Date()}}})]);
   if(!owned && !pass) return new Response(null,{status:403});
 }
 const url=mediaClient().url(asset.publicId,{resource_type:asset.resourceType as 'image',type:'authenticated',format:asset.format||'pdf',sign_url:true,secure:true});
 const remote=await fetch(url,{cache:'no-store'});
 if(!remote.ok) return new Response(null,{status:502});
 return new Response(remote.body,{headers:{'Content-Type':'application/pdf','Cache-Control':'private, no-store','Content-Disposition':'inline; filename="lecture.pdf"','X-Content-Type-Options':'nosniff'}});
}
