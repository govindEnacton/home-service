import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { SignOutButton } from "./sign-out-button";

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader />
      <h1>Home Service</h1>
      <SidebarContent>
        <SidebarGroup></SidebarGroup>
      </SidebarContent>
      <div className="text-center w-full">
        <SignOutButton />
      </div>
      <SidebarFooter />
    </Sidebar>
  );
}
