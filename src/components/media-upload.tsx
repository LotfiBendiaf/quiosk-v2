'use client';
import { useState } from 'react';
export function MediaUpload({
  kind,
  name,
  onUrl,
}: {
  kind: 'cover' | 'author' | 'document' | 'preview';
  name: string;
  onUrl?: (url: string) => void;
}) {
  const [id, setId] = useState('');
  const [message, setMessage] = useState('');
  return (
    <div className="my-3">
      <label className="block text-sm">
        {kind === 'document'
          ? 'PDF protégé'
          : kind === 'preview'
            ? 'PDF d’aperçu'
            : 'Image'}{' '}
        <input
          type="file"
          accept={
            kind === 'document' || kind === 'preview'
              ? 'application/pdf'
              : 'image/png,image/jpeg,image/webp'
          }
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setMessage('Envoi en cours…');
            const data = new FormData();
            data.set('file', file);
            data.set('kind', kind);
            try {
              const response = await fetch('/api/media/upload', {
                method: 'POST',
                body: data,
              });
              const result = await response.json();
              if (!response.ok) throw new Error(result.error);
              setId(result.id);
              if (result.url) onUrl?.(result.url);
              setMessage('Fichier enregistré.');
            } catch (err) {
              setMessage(
                err instanceof Error ? err.message : 'Échec de l’envoi',
              );
            }
          }}
        />
      </label>
      <input type="hidden" name={name} value={id} />
      <p role="status" className="text-sm">
        {message}
      </p>
    </div>
  );
}
