import { requireAuthor } from '@/server/authorization';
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
          <input
            name="title"
            required
            maxLength={200}
            className="block w-full border p-2 text-black"
          />
        </label>
        <label className="block">
          Description
          <textarea
            name="description"
            required
            className="block w-full border p-2 text-black"
          />
        </label>
        <label className="block">Type de publication<select name="type" required className="block w-full border p-2 text-black"><option value="BOOK">Livre</option><option value="MAGAZINE">Magazine</option><option value="PRESS">Presse</option></select></label>
        <label className="block">Catégorie<select name="categoryId" required className="block w-full border p-2 text-black"><option value="">Choisir une catégorie</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="block">Accès<select name="accessClass" className="block w-full border p-2 text-black"><option value="FREE">Gratuit</option><option value="PAID">Payant</option></select></label>
        <label className="block">Prix proposé (DA)<input name="price" inputMode="decimal" placeholder="0" className="block w-full border p-2 text-black" /></label>
        <MediaUpload kind="cover" name="coverAssetId" />
        <MediaUpload kind="document" name="documentAssetId" />
        <MediaUpload kind="preview" name="previewAssetId" />
        <button className="rounded border p-3">Envoyer à la modération</button>
      </form>
    </main>
  );
}
