export const instant = false;
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { requireAdmin } from '@/server/authorization';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@/components/ui/breadcrumb';
import { AdminNavigation, AdminBreadcrumb } from './admin-navigation';
import { AccountMenu } from '@/components/auth/account-menu';
export default async function AdministrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-5 font-serif text-2xl text-champagne">
          Quiosk{' '}
          <span className="block font-sans text-xs text-rose">
            Administration
          </span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Éditorial</SidebarGroupLabel>
            <AdminNavigation />
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/">
                  <ExternalLink /> Voir la vitrine
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border px-4">
          <div className="flex items-center gap-3">
            <SidebarTrigger aria-label="Ouvrir la navigation" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/administration">
                    Administration
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <AdminBreadcrumb />
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <AccountMenu />
        </header>
        <main id="contenu" className="p-4 md:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
