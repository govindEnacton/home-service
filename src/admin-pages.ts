import { z } from "zod";

export const approvalQueues = ["profiles", "offerings", "categories"] as const;
export type ApprovalQueue = (typeof approvalQueues)[number];
export const approvalLabels = { profiles: "Provider profiles", offerings: "Service offerings", categories: "Category suggestions" } as const;

export const adminOverviewSearch = z.object({
  range: z.enum(["week", "month", "quarter", "custom"]).optional().catch(undefined),
  from: z.iso.date().optional().catch(undefined),
  to: z.iso.date().optional().catch(undefined),
});

export type AdminOverviewSearch = z.output<typeof adminOverviewSearch>;
const dayMs = 86_400_000;

export function validAdminOverviewDates(from: string, to: string, today: string) {
  return z.iso.date().safeParse(from).success && z.iso.date().safeParse(to).success
    && from <= to && to <= today && Date.parse(to) - Date.parse(from) < 366 * dayMs;
}

export function resolveAdminOverviewDates({ range, from, to }: AdminOverviewSearch, now = new Date()) {
  const today = new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
  if (range === "custom" && from && to && validAdminOverviewDates(from, to, today)) {
    return { range, from, to, today };
  }
  const preset = range === "week" || range === "quarter" ? range : "month";
  const days = { week: 7, month: 30, quarter: 90 }[preset];
  return { range: preset, from: new Date(Date.parse(today) - (days - 1) * dayMs).toISOString().slice(0, 10), to: today, today };
}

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
  ["feedback", "Feedback"], 
] as const;

export const adminProviderProfileSearch = z.object({
  tab: z.enum(["overview", "services", "bookings", "feedback", "activity"]).optional().catch(undefined),
  page: listSearch.page,
});
