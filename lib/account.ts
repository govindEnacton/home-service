import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { customerProfile } from "@/db/schema";
import { auth } from "@/lib/auth";

export const getAccount = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const user = session.user;
  if (user.role === "provider") return { user, address: null };

  const [profile] = await db
    .select({ address: customerProfile.address })
    .from(customerProfile)
    .where(eq(customerProfile.userId, user.id));

  return { user, address: profile?.address ?? null };
});

export async function getWorkspaceAccount() {
  const account = await getAccount();
  if (account.user.role === "customer" && account.address === null) {
    redirect("/onboarding");
  }
  return account;
}
