'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  LayoutDashboard,
  Tags,
  Building2,
  Newspaper,
  Users,
  PenLine,
} from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
const links = [
  { href: '/administration', label: 'Vue d’ensemble', icon: LayoutDashboard },
  {
    href: '/administration/publications',
    label: 'Publications',
    icon: BookOpen,
  },
  {
    href: '/administration/editions',
    label: 'Numéros et éditions',
    icon: Newspaper,
  },
  { href: '/administration/commandes', label: 'Commandes', icon: BookOpen },
  { href: '/administration/pouls', label: 'Le Pouls', icon: LayoutDashboard },
  { href: '/administration/categories', label: 'Catégories', icon: Tags },
  { href: '/administration/utilisateurs', label: 'Utilisateurs', icon: Users },
  { href: '/administration/auteurs', label: 'Auteurs', icon: PenLine },
  {
    href: '/administration/editeurs',
    label: 'Maisons d’édition',
    icon: Building2,
  },
];
export function AdminNavigation() {
  const path = usePathname();
  return (
    <SidebarMenu>
      {links.map(({ href, label, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            asChild
            isActive={
              href === '/administration' ? path === href : path.startsWith(href)
            }
          >
            <Link href={href}>
              <Icon /> {label}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
export function AdminBreadcrumb() {
  const path = usePathname();
  const current = links.find(
    (link) => link.href !== '/administration' && path.startsWith(link.href),
  );
  return current ? (
    <>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>{current.label}</BreadcrumbPage>
      </BreadcrumbItem>
    </>
  ) : null;
}
