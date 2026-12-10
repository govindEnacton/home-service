import type { userRole } from "@/db/auth-schema";

export type AccountRole = (typeof userRole.enumValues)[number];

export const authRoutes = {
  customer: {
    label: "Customer",
    dashboard: "/dashboard",
  },
  provider: {
    label: "Provider",
    dashboard: "/provider/dashboard",
  },
} as const satisfies Record<AccountRole, {
  label: string;
  dashboard: string;
}>;
