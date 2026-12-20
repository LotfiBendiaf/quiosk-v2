'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAuth, requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
export async function createOrder(form:FormData) {
 const user=await requireAuth(); const db=getDb(); const id=String(form.get('publicationId')||''); const plan=String(form.get('plan')||'');
 if(plan==='DECOUVERTE'||plan==='ILLIMITE') { const order=await db.purchaseOrder.create({data:{userId:user.id,plan,amountMinor:plan==='DECOUVERTE'?150000:350000}}); redirect(`/commande/${order.id}`); }
 const p=await db.publication.findUnique({where:{id}});
 if(!p||p.status!=='PUBLISHED'||p.accessClass!=='PAID'||!p.priceMinor) throw new Error('Publication indisponible');
 const order=await db.purchaseOrder.create({data:{userId:user.id,publicationId:id,amountMinor:p.priceMinor}}); redirect(`/commande/${order.id}`);
}
export async function confirmOrder(form:FormData) {
 const admin=await requireAdmin(); const id=String(form.get('id')); const db=getDb();
 await db.$transaction(async tx=>{const order=await tx.purchaseOrder.findUnique({where:{id}}); if(!order||order.status!=='PENDING') return;
 await tx.purchaseOrder.update({where:{id},data:{status:'CONFIRMED',confirmedAt:new Date(),confirmedById:admin.id}});
 if(order.plan) {const expires=new Date();expires.setMonth(expires.getMonth()+1);await tx.passSubscription.create({data:{orderId:id,userId:order.userId,plan:order.plan,expiresAt:expires}});}
 else await tx.readingEntitlement.create({data:{orderId:id,userId:order.userId,publicationId:order.publicationId,issueId:order.issueId}});
 }); revalidatePath('/administration/commandes'); revalidatePath('/salon');
}
