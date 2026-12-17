import { ReferencePage } from '../references/reference-page';
export const instant = false;
export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ReferencePage kind="publisher" searchParams={searchParams} />;
}
