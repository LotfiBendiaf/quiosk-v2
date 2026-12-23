# Sécurité — phase 3

Phase 3.2 : les liens de vérification et de réinitialisation sont conservés seulement dans un fichier local ignoré lorsque `AUTH_DEV_MAILBOX=1` et que `NODE_ENV` n'est pas `production`. Sans Resend en production, l'envoi échoue explicitement. Le rôle interne n'est pas inclus dans la réponse de session publique constatée lors du test. Le script de bootstrap admin exige une adresse explicitement désignée, un compte vérifié et une confirmation textuelle ; il n'est jamais appelé automatiquement.

Les requêtes du catalogue imposent `PUBLISHED` côté serveur, y compris l’accès direct par slug. Les favoris utilisent l’identité de session côté serveur et une clé composée `(userId, publicationId)` ; aucun identifiant utilisateur envoyé par le navigateur n’est accepté. Les routes privées doivent appeler `requireAuth` ou un helper de rôle près des données. La connexion n’est pas simulée quand la base ou les secrets manquent. Better Auth gère les jetons, les cookies, les contrôles d’origine et CSRF ; une limite de 10 requêtes/minute est configurée. En déploiement multi-instance, remplacer le stockage mémoire de la limitation par un stockage partagé.

À faire avant mise en production : tests d’intégration contre une base de développement, revue des paramètres Resend et d’origine, politique de conservation des données et supervision des erreurs.

## Contrôle du 16 décembre 2026

Les URL de base restent dans `.env` ignoré par Git. La configuration Prisma échoue désormais explicitement si `DIRECT_URL` manque. Le runtime utilise seulement `DATABASE_URL` poolée ; le seed et les migrations utilisent la connexion directe. Les parcours authentifiés demeurent non validés de bout en bout faute de secret Better Auth et de configuration Resend.

## Transitions éditoriales

L'action de changement de statut exige une session administrateur, valide l'état source et cible, effectue une mise à jour conditionnelle et écrit l'audit dans la même transaction. La migration d'audit reste à appliquer après vérification de la cible de développement.

## Phase 4.5

Sur la branche de consolidation V1, Better Auth refuse la création de toute nouvelle session lorsque `accountStatus` n'est pas `ACTIVE`. La suspension supprime les sessions existantes dans la même transaction que le changement d'état ; les accès applicatifs relisent aussi l'état du compte en base. L'accès auteur exige un compte actif, une adresse vérifiée, le rôle `AUTHOR` et un profil approuvé. Ces garanties ne remplacent pas les tests d'intégration contre une base de développement Neon explicitement vérifiée.

`AccountStatus` est séparé de `Role`. Les mutations administratives revérifient l'acteur actif, vérifié et `ADMIN` dans la transaction, indépendamment du rendu de la page. L'acteur ne peut se suspendre. Le dernier administrateur actif ne peut être suspendu ; les opérations sensibles sont sérialisées par isolation `Serializable` et verrou consultatif transactionnel. Les candidatures publiques n'acceptent ni rôle ni statut d'approbation issus du navigateur. Les audits ne contiennent ni mot de passe ni jeton. L'attribution des publications est conservée. La promotion ADMIN reste hors de l'interface.

La validation navigateur 4.5 confirme l'inscription en `READER` malgré un rôle injecté, le refus des routes administrateur aux invités/lecteurs, l'approbation atomique, la révocation de session après promotion et suspension, le maintien du rôle lecteur après refus, la resoumission sans doublon, la restauration et les écritures d'audit. Le contrôle du dernier administrateur est protégé dans le code mais n'a pas été exercé sur la base partagée, qui contient plusieurs administrateurs préexistants ; aucune modification massive de leurs rôles n'a été tentée pour simuler cet état.
