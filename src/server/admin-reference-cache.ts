import { revalidatePath } from 'next/cache';

export function invalidateReferencePages() {
  for (const path of [
    '/',
    '/kiosque',
    '/comptoir',
    '/recherche',
    '/administration',
    '/administration/publications',
    '/administration/publications/nouveau',
    '/administration/categories',
    '/administration/editeurs',
  ])
    revalidatePath(path);
  revalidatePath('/publications/[slug]', 'page');
  revalidatePath('/administration/publications/[id]', 'page');
}
