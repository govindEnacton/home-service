import { z } from "zod";

export const approvalQueues = ["profiles", "offerings", "categories"] as const;
export type ApprovalQueue = (typeof approvalQueues)[number];
export const approvalLabels = { profiles: "Provider profiles", offerings: "Service offerings", categories: "Category suggestions" } as const;

const listSearch = {
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.number().int().min(1).max(100_000).optional().catch(undefined),
};

export const adminApprovalSearch = z.object({
  ...listSearch,
  queue: z.enum(approvalQueues).optional().catch(undefined),
  status: z.enum(["pending", "approved", "rejected", "all"]).optional().catch(undefined),
  review: z.string().max(73).regex(/^[a-f0-9-]+(?::[a-f0-9-]+)?$/i).optional().catch(undefined),
});

export const adminBookingSearch = z.object({
  ...listSearch,
  status: z.enum(["all", "today", "active", "completed", "closed"]).optional().catch(undefined),
  booking: z.uuid().optional().catch(undefined),
});

export const adminPaymentSearch = z.object({
  ...listSearch,
  status: z.enum(["all", "exceptions", "review", "pending", "paid", "refund_pending", "refunded"]).optional().catch(undefined),
  booking: z.uuid().optional().catch(undefined),
});

export const adminProviderSearch = z.object({
  ...listSearch,
  status: z.enum(["all", "pending", "approved", "rejected", "onboarding", "disabled"]).optional().catch(undefined),
});

export const providerAdminTabs = [
  ["overview", "Overview"], ["services", "Services"], ["bookings", "Bookings"],
  ["availability", "Availability"], ["feedback", "Feedback"], ["activity", "Activity"],
] as const;

export const adminProviderProfileSearch = z.object({
  tab: z.enum(["overview", "services", "bookings", "availability", "feedback", "activity"]).optional().catch(undefined),
  page: listSearch.page,
});
