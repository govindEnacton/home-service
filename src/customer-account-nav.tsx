import { Link, useHydrated } from "@tanstack/react-router";
import { CalendarDays, House, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Notifications } from "./dashboard-shell";
import type { ComponentProps } from "react";
import "./storefront.css";

export function CustomerAccountMenu() {
  const ready = useHydrated();
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline" size="icon" aria-label="Account menu" disabled={!ready} className="size-11 rounded-full"><UserRound aria-hidden="true" /></Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" sideOffset={8} className="storefront min-w-40">
      <DropdownMenuItem asChild className="min-h-11 px-3"><Link to="/bookings"><CalendarDays aria-hidden="true" /> My bookings</Link></DropdownMenuItem>
      <DropdownMenuItem asChild className="min-h-11 px-3"><Link to="/profile"><UserRound aria-hidden="true" /> Profile</Link></DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}

export function CustomerAccountNav({ inbox }: { inbox: ComponentProps<typeof Notifications>["items"] }) {
  return <header className="border-b bg-card">
    <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <Link to="/" className="storefront-brand"><span className="storefront-mark"><House aria-hidden="true" /></span>Home Service</Link>
      <div className="flex items-center gap-2"><Notifications items={inbox} /><CustomerAccountMenu /></div>
    </div>
  </header>;
}
