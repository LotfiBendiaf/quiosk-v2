import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { buttonVariants, Button } from '@/components/ui/button';
export function BrandLogo() {
  return (
    <Link
      href="/"
      className="font-serif text-3xl font-semibold tracking-[.12em] uppercase"
    >
      Quiosk<span className="text-copper">.</span>
    </Link>
  );
}
export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1240px] px-5 sm:px-6', className)}
    >
      {children}
    </div>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-champagne text-xs font-semibold uppercase tracking-[.3em]">
      {children}
    </p>
  );
}
export function EditorialHeading({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        'font-serif text-[clamp(2.5rem,5vw,3.75rem)] leading-tight font-medium wrap-anywhere',
        className,
      )}
    >
      {children}
    </h1>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-none">
        {title}
      </h2>
      {description && <p className="mt-3 max-w-xl text-rose">{description}</p>}
    </div>
  );
}
export function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className={buttonVariants({ variant: 'editorial' })} href={href}>
      {children}
    </Link>
  );
}
export function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className={buttonVariants({ variant: 'secondary' })} href={href}>
      {children}
    </Link>
  );
}
export function PublicationCover({
  title,
  image,
}: {
  title: string;
  image?: string;
}) {
  return (
    <div className="relative flex aspect-[3/4] w-full min-w-0 items-center justify-center overflow-hidden rounded-xl bg-wine p-4 text-center shadow-xl shadow-ink/30 sm:p-6">
      {image ? (
        <Image
          src={image}
          alt={`Couverture de ${title}`}
          fill
          sizes="(max-width: 640px) 80vw, 320px"
          className="object-contain"
        />
      ) : (
        <span className="min-w-0 max-w-full font-serif text-[clamp(1.125rem,5vw,1.875rem)] leading-tight wrap-break-word text-ivory">
          {title}
        </span>
      )}
    </div>
  );
}
export function PriceDisplay({
  amount,
  currency = 'DZD',
}: {
  amount: number;
  currency?: string;
}) {
  return (
    <span className="font-serif text-2xl text-champagne">
      {new Intl.NumberFormat('fr-DZ').format(amount)} {currency}
    </span>
  );
}
export function StatusBadge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'success' | 'warning';
}) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-3 py-1 text-xs',
        tone === 'success'
          ? 'border-success text-success'
          : tone === 'warning'
            ? 'border-warning text-warning'
            : 'border-copper text-champagne',
      )}
    >
      {children}
    </span>
  );
}
export function PublicationCard({
  title,
  category,
  description,
}: {
  title: string;
  category: string;
  description?: string;
}) {
  return (
    <article className="group">
      <PublicationCover title={title} />
      <p className="mt-5 text-xs uppercase tracking-widest text-champagne">
        {category}
      </p>
      <h3 className="mt-1 font-serif text-3xl">{title}</h3>
      {description && <p className="mt-1 text-sm text-rose">{description}</p>}
    </article>
  );
}
export function PressCard({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  return (
    <article className="border-t border-wine py-5">
      <p className="text-xs uppercase tracking-widest text-champagne">
        {category}
      </p>
      <h3 className="mt-2 font-serif text-3xl">{title}</h3>
    </article>
  );
}
export function ReadingProgress({ value, label = 'Progression de lecture' }: { value: number; label?: string }) {
  const safeValue = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-2.5 overflow-hidden rounded-full bg-wine"
    >
      <div
        className="h-full rounded-full bg-[image:var(--progress-gradient)]"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-wine p-8">
      <h3 className="font-serif text-3xl">{title}</h3>
      <p className="mt-2 text-rose">{description}</p>
    </div>
  );
}
export function LoadingState() {
  return (
    <div role="status" className="animate-pulse space-y-3">
      <span className="sr-only">Chargement…</span>
      <Skeleton className="h-5 w-48 bg-wine" />
      <Skeleton className="h-32 bg-wine" />
    </div>
  );
}
export function FormField({
  label,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-rose">
        {label}
      </label>
      <Input
        id={id}
        className="w-full rounded-md border border-wine bg-ink px-4 py-3 text-ivory focus-visible:outline-champagne"
        {...props}
      />
    </div>
  );
}
export { Button };
