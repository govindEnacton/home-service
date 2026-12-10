import { Suspense } from "react";
import { AppSidebar, SidebarProfile } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { getWorkspaceAccount } from "@/lib/account";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar>
        <Suspense fallback={null}>
          <WorkspaceProfile />
        </Suspense>
      </AppSidebar>
      <SidebarInset>
        <header className="flex h-12 items-center border-b px-4">
          <SidebarTrigger />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

async function WorkspaceProfile() {
  const { user: { name, email } } = await getWorkspaceAccount();
  return <SidebarProfile name={name} email={email} />;
}
