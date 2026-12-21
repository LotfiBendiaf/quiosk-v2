import { requireAuthor } from '@/server/authorization';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MediaUpload } from '@/components/media-upload';
import { submit } from './actions';
import { getDb } from '@/server/db';
export default async function Page() {
  await requireAuthor();
  const categories = await getDb().category.findMany({ orderBy: { name: 'asc' } });
  return (
    <main className="mx-auto max-w-2xl p-10">
      <h1 className="font-serif text-4xl">Soumettre une publication</h1>
      <form action={submit} className="mt-8 space-y-5">
        <label className="block">
          Titre
          <Input
            name="title"
            required
            maxLength={200}
            className="block w-full border p-2 text-black"
          />
        </label>
        <label className="block">
          Description
          <Textarea
            name="description"
            required
            className="block w-full border p-2 text-black"
          />
        </label>
        <label className="block">Type de publication<select name="type" required className="block w-full border p-2 text-black"><option value="BOOK">Livre</option><option value="MAGAZINE">Magazine</option><option value="PRESS">Presse</option></select></label>
        <label className="block">Catégorie<select name="categoryId" required className="block w-full border p-2 text-black"><option value="">Choisir une catégorie</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="block">Accès<select name="accessClass" className="block w-full border p-2 text-black"><option value="FREE">Gratuit</option><option value="PAID">Payant</option></select></label>
        <label className="block">Prix proposé (DA)<input name="price" inputMode="decimal" placeholder="0" className="block w-full border p-2 text-black" /></label>
        <label className="block">Langue<Input name="language" defaultValue="fr" required /></label>
        <label className="flex gap-2"><input type="checkbox" name="rights" required />Je déclare détenir les droits nécessaires à cette publication.</label>
        <MediaUpload kind="cover" name="coverAssetId" />
        <MediaUpload kind="document" name="documentAssetId" />
        <MediaUpload kind="preview" name="previewAssetId" />
        <div className="flex flex-wrap gap-3"><Button name="intent" value="draft" variant="outline">Enregistrer le brouillon</Button><Button name="intent" value="submit">Envoyer à la modération</Button></div>
      </form>
    </main>
  );
}
