import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { CalendarDays, LayoutDashboard, ListChecks, ReceiptIndianRupee, ShieldCheck, UsersRound } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { useDashboardActions } from "../dashboard-common";
import { Notifications } from "../dashboard-shell";
import { DashboardPending } from "../dashboard-state";
import { getAdminHeader } from "../workspace.functions";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => ({ admin: await getAdminHeader() }),
  headers: () => ({ "Cache-Control": "private, no-store" }),
  pendingComponent: DashboardPending,
  errorComponent: () => <main className="mx-auto max-w-lg space-y-3 px-5 py-16"><h1 className="text-2xl font-semibold">Admin console unavailable</h1>
    <p className="text-muted-foreground">Try refreshing the page.</p><Link to="/" className="underline underline-offset-4">Back to Home Service</Link></main>,
  notFoundComponent: () => <main className="mx-auto max-w-lg space-y-3 px-5 py-16"><h1 className="text-2xl font-semibold">Admin profile required</h1>
    <p className="text-muted-foreground">Provision an admin profile before opening the console.</p><Link to="/" className="underline underline-offset-4">Back to Home Service</Link></main>,
  component: AdminShell,
});

const pages = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/providers", label: "Providers", icon: UsersRound },
  { to: "/admin/approvals", label: "Approvals", icon: ListChecks },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/admin/payments", label: "Payments", icon: ReceiptIndianRupee },
] as const;

function AdminNavigation({ name, pending }: { name: string; pending: number }) {
  const pathname = useLocation({ select: location => location.pathname.replace(/\/$/, "") });
  const { setOpenMobile } = useSidebar();
  return <Sidebar>
    <SidebarHeader className="px-4 py-4">
      <Link to="/admin" onClick={() => setOpenMobile(false)} className="flex min-h-11 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><ShieldCheck className="size-5" aria-hidden="true" /></span>
        <span className="min-w-0"><span className="block truncate text-sm font-semibold">Home Service</span><span className="block text-xs text-muted-foreground">Admin console</span></span>
      </Link>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup className="px-3">
        <nav aria-label="Admin navigation">
          <SidebarMenu>
            {pages.map(({ to, icon: Icon, label }) => <SidebarMenuItem key={to}>
              <SidebarMenuButton asChild isActive={pathname === to || to === "/admin/providers" && pathname.startsWith(`${to}/`)} className="min-h-11">
                <Link to={to} aria-current={pathname === to ? "page" : undefined} onClick={() => setOpenMobile(false)}>
                  <Icon aria-hidden="true" /><span>{label}</span>
                </Link>
              </SidebarMenuButton>
              {to === "/admin/approvals" && pending > 0 && <SidebarMenuBadge className="top-3 tabular-nums" aria-label={`${pending} pending approvals`}>{pending}</SidebarMenuBadge>}
            </SidebarMenuItem>)}
          </SidebarMenu>
        </nav>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter className="border-t px-4 py-3"><p className="truncate text-sm font-medium">{name}</p><p className="text-xs text-muted-foreground">Administrator</p></SidebarFooter>
  </Sidebar>;
}

function AdminShell() {
  const { admin: { name, inbox, queues } } = Route.useRouteContext();
  const { signOut, signOutError } = useDashboardActions("admin");
  return <SidebarProvider>
    <AdminNavigation name={name} pending={queues.profiles + queues.offerings + queues.categories} />
    <SidebarInset className="min-w-0 bg-background">
      <header className="sticky top-0 z-20 flex min-h-15 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6">
        <div className="flex items-center gap-2"><SidebarTrigger aria-label="Toggle admin navigation" className="size-10" /><span className="text-sm font-medium">Admin console</span></div>
        <div className="flex items-center gap-2"><Notifications items={inbox} />{signOut}</div>
      </header>
      <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-7 sm:py-8">
        {signOutError && <Alert variant="destructive"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
        <Outlet />
      </main>
    </SidebarInset>
  </SidebarProvider>;
}
