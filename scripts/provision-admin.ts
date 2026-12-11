import "dotenv/config";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminProfile, customerProfile, serviceProvider, user } from "@/db/schema";

try {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Pass the email of a freshly registered account.");
  await db.transaction(async (transaction) => {
    await transaction.execute(sql`lock table "user" in share row exclusive mode`);
    const [account] = await transaction.select({ id: user.id }).from(user).where(eq(user.email, email));
    if (!account) throw new Error("Register that email before provisioning the admin.");
    const [admin] = await transaction.select({ userId: adminProfile.userId }).from(adminProfile);
    if (admin?.userId === account.id) return;
    if (admin) throw new Error("An admin already exists.");
    const [customer] = await transaction.select({ id: customerProfile.userId }).from(customerProfile).where(eq(customerProfile.userId, account.id));
    const [provider] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
    if (customer || provider) throw new Error("Use a freshly registered account without a customer or provider profile.");
    await transaction.update(user).set({ role: "admin" }).where(eq(user.id, account.id));
    await transaction.insert(adminProfile).values({ userId: account.id });
  });
  console.info("Admin account is ready. Sign in again to refresh the session.");
} finally {
  await db.$client.end();
}
