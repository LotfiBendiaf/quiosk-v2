import 'dotenv/config';
import assert from 'node:assert/strict';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
const target=process.env.UAT_DATABASE_URL;
assert(target && process.env.APP_ENV==='uat' && process.env.UAT_DB_HOST && process.env.UAT_DB_NAME,'Cible UAT explicite requise');
const url=new URL(target);
const verifiedUatHost = 'ep-fancy-brook-bdrfi3nl-pooler.c-8.us-east-2.aws.neon.tech';
if (process.env.UAT_BRANCH_ID !== 'br-billowing-shape-bdweawp9' || process.env.UAT_ENDPOINT_ID !== 'ep-fancy-brook-bdrfi3nl' || url.hostname !== verifiedUatHost) throw new Error('Branche ou endpoint UAT non vérifié (développement et production exclus).');
assert(url.hostname===process.env.UAT_DB_HOST && decodeURIComponent(url.pathname.slice(1))===process.env.UAT_DB_NAME && process.env.UAT_CONFIRM===`uat:${url.hostname}/${process.env.UAT_DB_NAME}`,'Cible UAT invalide');
const db=new PrismaClient({adapter:new PrismaNeon({connectionString:target})});
try {
 const current=await db.$queryRaw<Array<{name:string}>>`SELECT current_database()::text AS name`;assert.equal(current[0]?.name,process.env.UAT_DB_NAME);
 const press=await db.publicationIssue.count({where:{status:'PUBLISHED',accessClass:'FREE',publication:{type:'PRESS',slug:{startsWith:'uat-'}}}});assert(press>=6,'Six éditions gratuites requises');
 const books=await db.publication.count({where:{type:'BOOK',status:'PUBLISHED',slug:{startsWith:'uat-'}}});assert(books>=6,'Six livres requis');
 const magazines=await db.publicationIssue.count({where:{status:'PUBLISHED',publication:{type:'MAGAZINE',slug:{startsWith:'uat-'}}}});assert(magazines>=6,'Six éditions de magazines requises');
 const passBooks=await db.publication.count({where:{type:'BOOK',status:'PUBLISHED',subscriptionEligible:true,slug:{startsWith:'uat-'}}});assert(passBooks>=5,'Cinq livres éligibles Pass requis');
 const excludedBooks=await db.publication.count({where:{type:'BOOK',status:'PUBLISHED',accessClass:'PAID',subscriptionEligible:false,slug:{startsWith:'uat-'}}});assert(excludedBooks>=1,'Un livre payant hors Pass requis');
 const passMagazines=await db.publicationIssue.count({where:{status:'PUBLISHED',subscriptionEligible:true,publication:{type:'MAGAZINE',slug:{startsWith:'uat-'}}}});assert(passMagazines>=4,'Quatre éditions de magazines éligibles Pass requises');
 for(const role of ['READER','SUBSCRIBER','AUTHOR','ADMIN']){const email=process.env[`UAT_${role}_EMAIL`];assert(email,`Email ${role} requis`);const user=await db.user.findUnique({where:{email},include:{accounts:true}});assert(user?.emailVerified && user.accounts.some(a=>a.providerId==='credential'),`Connexion ${role}`);}
 const reader=await db.user.findUniqueOrThrow({where:{email:process.env.UAT_READER_EMAIL!},include:{favorites:true,progress:true,entitlements:true}});assert(reader.favorites.length && reader.progress.some(p=>p.bookmarkPages.length) && reader.entitlements.length,'Parcours lecture/achat');
 const subscriber=await db.user.findUniqueOrThrow({where:{email:process.env.UAT_SUBSCRIBER_EMAIL!},include:{subscriptions:true}});assert(subscriber.subscriptions.some(s=>s.plan==='DECOUVERTE' && s.expiresAt>new Date()),'Abonnement actif');
 const author=await db.user.findUniqueOrThrow({where:{email:process.env.UAT_AUTHOR_EMAIL!},include:{authorProfile:{include:{publications:{include:{publication:true}}}}}});assert(author.authorProfile?.approvalStatus==='APPROVED' && new Set(author.authorProfile.publications.map(p=>p.publication.status)).size>=3,'États éditoriaux');
 const admin=await db.user.findUniqueOrThrow({where:{email:process.env.UAT_ADMIN_EMAIL!}});assert.equal(admin.role,'ADMIN');
 console.log('Acceptation UAT: catalogue, lecture, achat, abonnement, auteur, administration OK.');
} finally {await db.$disconnect();}
