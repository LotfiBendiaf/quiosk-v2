import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { hashPassword } from 'better-auth/crypto';
import { v2 as cloudinary } from 'cloudinary';
import { resolve } from 'node:path';
import { generateContent } from './uat-content.mjs';
const target = process.env.UAT_DATABASE_URL;
if (!target || !process.env.UAT_DB_HOST || !process.env.UAT_DB_NAME || process.env.APP_ENV !== 'uat') throw new Error('Cible UAT isolée non configurée.');
const parsed = new URL(target);
const verifiedUatHost = 'ep-fancy-brook-bdrfi3nl-pooler.c-8.us-east-2.aws.neon.tech';
if (process.env.UAT_BRANCH_ID !== 'br-billowing-shape-bdweawp9' || process.env.UAT_ENDPOINT_ID !== 'ep-fancy-brook-bdrfi3nl' || parsed.hostname !== verifiedUatHost) throw new Error('Branche ou endpoint UAT non vérifié (développement et production exclus).');
const identity = `${parsed.hostname}/${decodeURIComponent(parsed.pathname.slice(1))}`;
if (parsed.hostname !== process.env.UAT_DB_HOST || decodeURIComponent(parsed.pathname.slice(1)) !== process.env.UAT_DB_NAME || process.env.UAT_CONFIRM !== `uat:${identity}`) throw new Error('Vérification de la base UAT refusée.');
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) throw new Error('Cloudinary requis.');
cloudinary.config({cloud_name:process.env.CLOUDINARY_CLOUD_NAME,api_key:process.env.CLOUDINARY_API_KEY,api_secret:process.env.CLOUDINARY_API_SECRET,secure:true});
const db = new PrismaClient({adapter:new PrismaNeon({connectionString:target})});
const folder='quiosk/uat/catalogue';
async function asset(path:string,key:string,purpose:string,protectedFile:boolean){
 const publicId=`${folder}/${key}-${purpose}`;
 const existing=await db.mediaAsset.findUnique({where:{publicId}});
 if(existing) return existing;
 const result=await cloudinary.uploader.upload(path,{public_id:publicId,overwrite:false,resource_type:'image',type:protectedFile?'authenticated':'upload',format:protectedFile?'pdf':undefined});
 return db.mediaAsset.upsert({where:{publicId},update:{},create:{publicId,resourceType:result.resource_type,deliveryType:result.type,format:result.format,purpose}});
}
async function account(role:'reader'|'subscriber'|'author'|'admin',userRole:'READER'|'AUTHOR'|'ADMIN'){
 const email=process.env[`UAT_${role.toUpperCase()}_EMAIL`];const password=process.env[`UAT_${role.toUpperCase()}_PASSWORD`];
 if(!email || !password || password.length<16) throw new Error(`Compte ${role}: email et mot de passe privé de 16 caractères requis.`);
 const existing=await db.user.findUnique({where:{email}});
 if(existing && !existing.name.startsWith('[UAT]')) throw new Error(`Compte ${role} préexistant hors UAT.`);
 const user=await db.user.upsert({where:{email},update:{},create:{email,name:`[UAT] ${role}`,emailVerified:true,role:userRole}});
 const local=await db.account.findUnique({where:{providerId_accountId:{providerId:'credential',accountId:user.id}}});
 if(!local) await db.account.create({data:{providerId:'credential',accountId:user.id,userId:user.id,password:await hashPassword(password)}});
 return user;
}
async function main(){
 const actual=await db.$queryRaw<Array<{name:string}>>`SELECT current_database()::text AS name`;
 if(actual[0]?.name!==process.env.UAT_DB_NAME) throw new Error('Nom de base UAT incompatible.');
 const credentials=['READER','SUBSCRIBER','AUTHOR','ADMIN'].map(x=>[process.env[`UAT_${x}_EMAIL`],process.env[`UAT_${x}_PASSWORD`]]);
 if(credentials.some(([e,p])=>!e || !p || p.length<16) || new Set(credentials.map(([e])=>e)).size!==4) throw new Error('Quatre comptes UAT distincts et leurs secrets requis.');
 const manifest=await generateContent(resolve('.uat-content'));
 const users={reader:await account('reader','READER'),subscriber:await account('subscriber','READER'),author:await account('author','AUTHOR'),admin:await account('admin','ADMIN')};
 const profile=await db.authorProfile.upsert({where:{userId:users.author.id},update:{},create:{userId:users.author.id,displayName:'Atelier Quiosk',approvalStatus:'APPROVED',reviewedAt:new Date(),reviewedById:users.admin.id}});
 const publisher=await db.publisher.upsert({where:{slug:'atelier-quiosk-uat'},update:{},create:{slug:'atelier-quiosk-uat',name:'Atelier Quiosk · démonstration'}});
 for(const [index,entry] of manifest.entries()){
  const {item,key,issueNumber,paths}=entry as {item:{title:string;type:'PRESS'|'BOOK'|'MAGAZINE';category:string;price?:number;free?:boolean};key:string;issueNumber:string|null;paths:{cover:string;document:string;preview:string}};
  const category=await db.category.upsert({where:{slug:`uat-${item.category.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}`},update:{},create:{slug:`uat-${item.category.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}`,name:item.category}});
  const [cover,document,preview]=await Promise.all([asset(paths.cover,key,'cover',false),asset(paths.document,key,'document',true),asset(paths.preview,key,'preview',true)]);
  const baseKey=key.replace(/-\d+$/,'');const publication=await db.publication.upsert({where:{slug:`uat-${baseKey}`},update:{subscriptionEligible:item.type==='BOOK'&&baseKey!=='au-dela-des-dunes'},create:{slug:`uat-${baseKey}`,title:item.title,description:`Création originale fictive pour la démonstration Quiosk : ${item.title}.`,type:item.type,status:'PUBLISHED',publishedAt:new Date(),accessClass:item.free?'FREE':'PAID',subscriptionEligible:item.type==='BOOK'&&baseKey!=='au-dela-des-dunes',priceMinor:item.type==='BOOK'?(item.price||0)*100:null,currency:item.free?null:'DZD',coverImage:cloudinary.url(cover.publicId,{secure:true,format:'svg'}),publisherId:publisher.id,coverAssetId:item.type==='BOOK'?cover.id:undefined,documentAssetId:item.type==='BOOK'?document.id:undefined,previewAssetId:item.type==='BOOK'?preview.id:undefined,categories:{create:{categoryId:category.id}},authors:{create:{authorId:profile.id}}}});
  if(issueNumber) await db.publicationIssue.upsert({where:{publicationId_issueNumber:{publicationId:publication.id,issueNumber}},update:{subscriptionEligible:item.type==='MAGAZINE'&&!item.free},create:{publicationId:publication.id,issueNumber,slug:`edition-${issueNumber}`,editionLabel:`Édition ${issueNumber}`,editionDate:new Date(Date.UTC(2026,11,20-Number(issueNumber))),description:'Édition fictive originale de démonstration.',status:'PUBLISHED',publishedAt:new Date(),accessClass:item.free?'FREE':'PAID',subscriptionEligible:item.type==='MAGAZINE'&&!item.free,priceMinor:item.free?null:(item.price||0)*100,currency:item.free?null:'DZD',coverImage:cloudinary.url(cover.publicId,{secure:true,format:'svg'}),coverAssetId:cover.id,documentAssetId:document.id,previewAssetId:preview.id}});
  if(index===0) console.log('Catalogue UAT en cours…');
 }
 for(const [state,title] of [['DRAFT','Carnet des ateliers'],['IN_REVIEW','Chroniques en attente']] as const){
  await db.publication.upsert({where:{slug:`uat-${state.toLowerCase()}-atelier`},update:{},create:{slug:`uat-${state.toLowerCase()}-atelier`,title,description:'Proposition fictive de démonstration du parcours éditorial.',type:'BOOK',status:state,accessClass:'FREE',coverImage:cloudinary.url(`${folder}/les-rues-d-alger-cover`,{secure:true,format:'svg'}),authors:{create:{authorId:profile.id}}}});
 }
 const book=await db.publication.findUniqueOrThrow({where:{slug:'uat-les-rues-d-alger'}});
 await db.favorite.upsert({where:{userId_publicationId:{userId:users.reader.id,publicationId:book.id}},update:{},create:{userId:users.reader.id,publicationId:book.id}});
 await db.readingProgress.upsert({where:{userId_publicationId_issueId:{userId:users.reader.id,publicationId:book.id,issueId:''}},update:{},create:{userId:users.reader.id,publicationId:book.id,page:3,bookmarkPages:[2]}});
 for(const [user,plan,publicationId,amountMinor] of [[users.reader,null,book.id,120000],[users.subscriber,'DECOUVERTE',null,150000]] as const){
  const existing=await db.purchaseOrder.findFirst({where:{userId:user.id,publicationId,plan,status:'CONFIRMED',paymentVerification:{startsWith:'UAT-FIXTURE:'}}});if(existing)continue;
  const order=await db.purchaseOrder.create({data:{userId:user.id,publicationId,plan,amountMinor,status:'CONFIRMED',confirmedAt:new Date(),confirmedById:users.admin.id,paymentVerification:`UAT-FIXTURE:${user.id}`}});
  if(plan){const expires=new Date();expires.setMonth(expires.getMonth()+1);await db.passSubscription.create({data:{userId:user.id,orderId:order.id,plan,expiresAt:expires}});}else await db.readingEntitlement.create({data:{userId:user.id,orderId:order.id,publicationId}});
 }
 console.log('Fixtures UAT synchronisées.');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.$disconnect());
