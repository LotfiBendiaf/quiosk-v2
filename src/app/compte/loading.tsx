import { Container } from '@/components/shared/design';
import { Skeleton } from '@/components/ui/skeleton';
export default function Loading() {
  return (
    <Container className="space-y-8 py-20" aria-busy="true">
      <span className="sr-only">Chargement…</span>
      <Skeleton className="h-16 w-2/3 bg-wine" />
      <Skeleton className="h-12 w-full bg-wine" />
      <div className="grid gap-8 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-72 bg-wine" />
        ))}
      </div>
    </Container>
  );
}
