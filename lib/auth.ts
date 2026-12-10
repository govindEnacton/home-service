import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { db } from "@/db";
import { userRole } from "@/db/auth-schema";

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
    user: {
      create: {
        before: async (user) => {
          if (!userRole.enumValues.some((role) => role === user.role)) {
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
