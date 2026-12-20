import { requireAuthor } from '@/server/authorization';
import { MediaUpload } from '@/components/media-upload';
import { submit } from './actions';
export default async function Page() {
  await requireAuthor();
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
        <MediaUpload kind="cover" name="coverAssetId" />
        <MediaUpload kind="document" name="documentAssetId" />
        <MediaUpload kind="preview" name="previewAssetId" />
        <button className="rounded border p-3">Envoyer à la modération</button>
      </form>
    </main>
  );
}
