import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getAuthoritativeSessionFromCtx } from "better-auth/api";
import { emailOTP } from "better-auth/plugins";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { session, user, userRole } from "@/db/auth-schema";
import { authRoutes, loginRoleHeader } from "./auth-routes";
import { emailCustomerAuth, googleCustomerAuth, sendCustomerCode, sendProviderEmailVerification } from "./customer-auth.server";

const signupPath = "/sign-up/email";
const passwordPath = "/sign-in/email";
const sendCodePath = "/email-otp/send-verification-otp";
const verifyCodePath = "/sign-in/email-otp";
const requestEmailChangePath = "/email-otp/request-email-change";
const changeEmailPath = "/email-otp/change-email";
const emailCodes = emailOTP({
  storeOTP: "hashed",
  allowedAttempts: 3,
  changeEmail: { enabled: true, verifyCurrentEmail: true },
  async sendVerificationOTP({ email, otp, type }, ctx) {
    try {
      await sendCustomerCode(email, otp, type === "email-verification" || type === "change-email" ? "email-change" : "sign-in");
    } catch {
      ctx?.setStatus(503);
    }
  },
});

async function findAccount(value: string, by: "id" | "email") {
  const [account] = await db.select({ role: user.role, providerDisabledAt: user.providerDisabledAt }).from(user).where(eq(user[by], value));
  return account;
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    transaction: true,
  }),
  emailAndPassword: {
    enabled: true,
  },
  // Providers use the password-confirmed server function. Customers use the OTP plugin.
  disabledPaths: ["/change-email", "/send-verification-email"],
  emailVerification: emailCustomerAuth ? {
    expiresIn: 30 * 60,
    sendVerificationEmail: ({ user, url }) => sendProviderEmailVerification(user.email, url),
  } : undefined,
  socialProviders: googleCustomerAuth ? { google: googleCustomerAuth } : {},
  plugins: emailCustomerAuth ? [emailCodes] : [],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const path = ctx.path;
      if (path === signupPath && ctx.body?.role !== "provider") {
        throw new APIError("FORBIDDEN", { message: "Use the customer sign-in page to create an account." });
      }
      if (!emailCustomerAuth || !(path.startsWith("/email-otp/") || path === verifyCodePath)) return;
      const sendsCurrentCode = path === sendCodePath && ctx.body?.type === "email-verification";
      if (sendsCurrentCode || path === requestEmailChangePath || path === changeEmailPath) {
        const current = await getAuthoritativeSessionFromCtx(ctx);
        if (!current) throw new APIError("UNAUTHORIZED");
        if (current.user.role !== "customer" || (sendsCurrentCode && ctx.body.email.toLowerCase() !== current.user.email.toLowerCase())) {
          throw new APIError("FORBIDDEN");
        }
        return;
      }
      if (!(path === verifyCodePath || (path === sendCodePath && ctx.body?.type === "sign-in"))) {
        throw new APIError("NOT_FOUND");
      }
      const account = await findAccount(ctx.body.email.toLowerCase(), "email");
      if (account && account.role !== "customer") {
        if (path === sendCodePath) return ctx.json({ success: true });
        throw new APIError("BAD_REQUEST", { message: "The sign-in code is invalid or expired." });
      }
    }),
  },
  rateLimit: {
    enabled: true,
    customRules: { [sendCodePath]: { window: 60, max: 5 } },
  },
  user: {
    changeEmail: { enabled: emailCustomerAuth },
    async validateUserInfo({ user, source }) {
      if (source.oauth?.providerId !== "google") return;
      if (user.emailVerified !== true) return { error: "google_email_unverified" };
      if (user.id && source.action !== "create-user" && (await findAccount(user.id, "id"))?.role !== "customer") {
        return { error: "customer_account_required" };
      }
    },
    additionalFields: {
      phone: { type: "string", required: false },
      role: { type: userRole.enumValues, defaultValue: "customer" },
      providerDisabledAt: { type: "date", required: false, input: false },
    },
  },
  databaseHooks: {
    account: {
      delete: {
        before: async (account, context) => {
          if (context?.path === verifyCodePath && (await findAccount(account.userId, "id"))?.role !== "customer") {
            throw new APIError("FORBIDDEN");
          }
        },
      },
    },
    session: {
      create: {
        before: async (session, context) => {
          const account = await findAccount(session.userId, "id");
          if (account?.role === "provider" && account.providerDisabledAt) {
            throw new APIError("FORBIDDEN", { message: "Your provider account is disabled. Contact support for help." });
          }
          if (context?.path !== passwordPath && context?.path !== verifyCodePath) return;
          const role = context.headers?.get(loginRoleHeader);
          if (context.path === verifyCodePath && account?.role !== "customer") {
            throw new APIError("FORBIDDEN");
          }
          if (context.path === passwordPath && account) {
            if (account.role === "customer") {
              throw new APIError("FORBIDDEN", { message: "Use the customer sign-in page to continue." });
            }
            if (role && account.role !== role) {
              throw new APIError("FORBIDDEN", { message: `Use ${authRoutes[account.role].login} to sign in to your ${account.role} account.` });
            }
          }
        },
      },
    },
    user: {
      create: {
        before: async (user, context) => {
          if (context?.path === verifyCodePath) {
            return { data: { ...user, role: "customer", name: "", phone: null, image: null } };
          }
          if (user.role !== "customer" && user.role !== "provider") {
            throw new APIError("BAD_REQUEST", { message: "Choose a valid account type." });
          }
        },
      },
      update: {
        before: async (user, context) => {
          if ("role" in user || "providerDisabledAt" in user) {
            throw new APIError("FORBIDDEN", { message: "Account type cannot be changed." });
          }
          if (context?.path === "/verify-email" && typeof user.email === "string") {
            return { data: { ...user, emailVerified: true } };
          }
        },
        after: async (updated, context) => {
          const providerChangedEmail = context?.path === "/verify-email" && updated.role === "provider";
          const customerChangedEmail = context?.path === changeEmailPath && updated.role === "customer";
          if (!providerChangedEmail && !customerChangedEmail) return;
          const current = context.context.session?.session.id;
          await db.delete(session).where(and(eq(session.userId, updated.id), current ? ne(session.id, current) : undefined));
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

export async function getActiveSession(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  return session?.user.role === "provider" && session.user.providerDisabledAt ? null : session;
}
