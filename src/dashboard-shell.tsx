import type { CSSProperties, ReactNode } from "react";
import { Link, useHydrated, useLocation } from "@tanstack/react-router";
import { Bell, House, type LucideIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { ActionForm } from "./action-form";
import { providerRequestLink, type ProviderPage } from "./provider-pages";
import { formatTime } from "./request-list";
import { markInboxRead, type getWorkspace } from "./workspace.functions";

type Page = { label: string; view?: ProviderPage; hash?: string; icon: LucideIcon; count?: number };
type ShellProps = {
  workspace: Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "customer" | "provider" }>;
  pages: readonly Page[];
  view?: ProviderPage;
  signOut: ReactNode;
  signOutError: boolean;
  children: ReactNode;
};

function Navigation({ view, name, role, pages }: { view?: ProviderPage; name: string; role: "provider" | "customer"; pages: readonly Page[] }) {
  const { setOpenMobile } = useSidebar();
  const hydrated = useHydrated();
  const onServices = useLocation({ select: location => location.hash === "offerings" });
  return <Sidebar>
    <SidebarHeader className="px-3 pt-4 pb-3">
      <Link {...(role === "provider" ? { to: "/provider/$view", params: { view: "overview" } } : { to: "/dashboard", search: {} })} onClick={() => setOpenMobile(false)} className="flex min-h-10 items-center gap-2 rounded-md px-2 font-semibold focus-visible:ring-2 focus-visible:ring-ring">
        <House className="size-5" aria-hidden="true" /> Home Service
      </Link>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <nav aria-label={role === "provider" ? "Provider navigation" : "Customer navigation"}>
          <SidebarMenu>
            {pages.map(({ label, view: page, hash, icon: Icon, count }) => {
              const active = view === page && (page !== "profile" || Boolean(hash) === (hydrated && onServices));
              return <SidebarMenuItem key={label}>
                <SidebarMenuButton asChild isActive={active} className="min-h-10">
                  <Link {...(role === "provider" ? { to: "/provider/$view", params: { view: page ?? "overview" } } :
                    { to: "/dashboard", search: (search: { view?: ProviderPage }) => ({ ...search, view: page }) })}
                    hash={hash} aria-current={active ? "page" : undefined} aria-label={count ? label : undefined}
                    aria-describedby={count ? "incoming-request-count" : undefined} onClick={() => setOpenMobile(false)}>
                    <Icon aria-hidden="true" /><span>{label}</span>
                    {!!count && <Badge variant="secondary" className="ml-auto min-w-5 px-1.5 tabular-nums" aria-hidden="true">{count}</Badge>}
                    {!!count && <span id="incoming-request-count" className="sr-only" aria-live="polite">{count} awaiting response</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>;
            })}
          </SidebarMenu>
        </nav>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter className="flex-row items-center gap-2 border-t px-4 py-3">
      {role === "provider" && <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-xs font-semibold">
        {name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
      </span>}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {role === "provider" && <p className="text-xs text-muted-foreground">Provider account</p>}
      </div>
    </SidebarFooter>
  </Sidebar>;
}

export function DashboardShell({ workspace, pages, view, signOut, signOutError, children }: ShellProps) {
  const provider = workspace.role === "provider";
  const incomingCount = provider ? pages.find((page) => page.view === "incoming-requests")?.count : undefined;
  return <SidebarProvider style={provider ? { "--sidebar-width": "13.875rem" } as CSSProperties : undefined}>
    <Navigation name={workspace.viewer.name || "Customer account"} role={workspace.role} pages={pages} view={view} />
    <SidebarInset className="min-w-0 bg-background">
      <header className="sticky top-0 z-20 flex min-h-15 items-center justify-between gap-2 border-b bg-card px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="relative">
            <SidebarTrigger className={provider ? "size-10 md:hidden" : "size-10"} aria-label="Toggle navigation"
              aria-describedby={incomingCount ? "mobile-incoming-requests" : undefined} />
            {!!incomingCount &&
              <Badge id="mobile-incoming-requests" variant="secondary" className="pointer-events-none absolute -top-1 -right-1 min-w-5 px-1.5 tabular-nums md:hidden">
                {incomingCount}<span className="sr-only"> incoming requests</span>
              </Badge>}
          </div>
          <span className="text-sm font-medium">{provider ? "Provider dashboard" : "Dashboard"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Notifications items={workspace.inbox} providerRequests={workspace.role === "provider" ? workspace.requests : undefined} />
          {signOut}
        </div>
      </header>
      <div className={`mx-auto w-full max-w-7xl space-y-6 p-4 pt-6 sm:px-7 sm:pt-8 ${provider ? "lg:px-7" : "lg:p-8"}`}>
        {signOutError && <Alert variant="destructive"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
        {children}
      </div>
    </SidebarInset>
  </SidebarProvider>;
}

export function Notifications({ items, providerRequests }: { items: ShellProps["workspace"]["inbox"]; providerRequests?: ShellProps["workspace"]["requests"] }) {
  const provider = Boolean(providerRequests);
  const requests = new Map(providerRequests?.map(request => [request.id, request]));
  const unread = items.filter((item) => !item.readAt).length;
  return <Sheet>
    <SheetTrigger asChild>
      <Button size="icon" variant="outline" className="relative size-10" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <Bell aria-hidden="true" />
        {unread > 0 && <Badge className="absolute -top-1 -right-1 min-w-4 rounded-full px-1" aria-hidden="true">{unread}</Badge>}
      </Button>
    </SheetTrigger>
    <SheetContent className="w-full overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md">
      <SheetHeader className="pr-12">
        <SheetTitle>Notifications</SheetTitle>
        <SheetDescription>Recent updates to your account and service requests.</SheetDescription>
      </SheetHeader>
      <div id="inbox" className="space-y-3 px-4 pb-4">
        {unread > 0 && <ActionForm onAction={() => markInboxRead()}>{(busy) => <Button variant="outline" disabled={busy}>Mark all as read</Button>}</ActionForm>}
        {items.length ? <ul className="divide-y">{items.map((item) => {
          const request = provider && item.requestId ? requests.get(item.requestId) : undefined;
          const linkClass = "block wrap-anywhere rounded-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring";
          return <li key={item.id} className="flex items-start gap-2 py-3">
            <div className="min-w-0 flex-1">
              {item.bookingId ? <SheetClose asChild>
                <Link to="/book/$id" params={{ id: item.bookingId }} className={linkClass}>{item.message}</Link>
              </SheetClose> : item.requestId ? <SheetClose asChild>
                <Link {...(provider ? (request ? providerRequestLink(request) : { to: "/provider/$view", params: { view: "requests" } }) :
                  { to: "/dashboard", search: (current: { view?: ProviderPage }) => ({ ...current, view: "requests" as const }) })}
                  hash={`request-${item.requestId}`} className={linkClass}>
                  {item.message}
                </Link>
              </SheetClose> : <p className="wrap-anywhere">{item.message}</p>}
              <time dateTime={item.createdAt.toISOString()} className="mt-1 block text-xs text-muted-foreground">{formatTime(item.createdAt)}</time>
            </div>
            {!item.readAt && <Badge variant="secondary" className="shrink-0">Unread</Badge>}
          </li>;
        })}</ul> : <p className="text-muted-foreground">No notifications yet. Request updates will appear here.</p>}
      </div>
    </SheetContent>
  </Sheet>;
}
