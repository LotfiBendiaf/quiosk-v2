export function priceToMinor(input: string): number | null {
  if (!/^(0|[1-9]\d{0,6})(?:[.,]\d{1,2})?$/.test(input)) return null;
  const [whole, fraction = ''] = input.replace(',', '.').split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
export function isTrustedCover(input: string): boolean {
  if (!input) return true;
  if (
    /^\/(?!\/)[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp|avif|svg)$/.test(input) &&
    !input.includes('..')
  )
    return true;
  try {
    const url = new URL(input);
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      ['images.unsplash.com', 'res.cloudinary.com'].includes(url.hostname)
    );
  } catch {
    return false;
  }
}
