import type { requestStatus } from "@/db/schema";

export const providerPages = ["overview", "bookings", "feedback", "incoming-requests", "requests", "availability", "services", "profile"] as const;
export type ProviderPage = (typeof providerPages)[number];

export function isProviderPage(value: unknown): value is ProviderPage {
  return providerPages.some(page => page === value);
}

export const bookingGroups = ["active", "completed", "cancelled"] as const;
export type BookingGroup = (typeof bookingGroups)[number];

export function isBookingGroup(value: unknown): value is BookingGroup {
  return bookingGroups.some(group => group === value);
}

export function bookingGroup(request: { status: (typeof requestStatus.enumValues)[number]; respondedAt: Date | null }): BookingGroup | undefined {
  switch (request.status) {
    case "accepted":
    case "in_progress": return "active";
    case "completed": return "completed";
    case "ended_early": return "cancelled";
    case "cancelled": return request.respondedAt ? "cancelled" : undefined;
  }
}

export function providerRequestLink(request: Parameters<typeof bookingGroup>[0] & { id: string }) {
  const group = bookingGroup(request);
  const view = group ? "bookings" : request.status === "pending" ? "incoming-requests" : "requests";
  return { to: "/provider/$view" as const, params: { view }, search: group ? { status: group } : {}, hash: `request-${request.id}` };
}
