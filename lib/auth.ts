import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user, userRole } from "@/db/auth-schema";
import { authRoutes, loginRoleHeader } from "./auth-routes";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    transaction: true,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      phone: { type: "string", required: false },
      role: { type: userRole.enumValues, defaultValue: "customer" },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session, context) => {
          if (context?.path !== "/sign-in/email") return;
          const role = context.headers?.get(loginRoleHeader);
          if (!role) return;

          const [account] = await db.select({ role: user.role }).from(user).where(eq(user.id, session.userId));
          if (account && account.role !== role) {
            throw new APIError("FORBIDDEN", { message: `Use ${authRoutes[account.role].login} to sign in to your ${account.role} account.` });
          }
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          if (user.role !== "customer" && user.role !== "provider") {
            throw new APIError("BAD_REQUEST", { message: "Choose a valid account type." });
          }
        },
      },
      update: {
        before: async (user) => {
          if ("role" in user) {
            throw new APIError("FORBIDDEN", { message: "Account type cannot be changed." });
          }
        },
      },
    },
  },
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
});
