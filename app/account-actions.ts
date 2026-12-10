"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { customerProfile, user } from "@/db/schema";
import { getAccount, getWorkspaceAccount } from "@/lib/account";
import { authRoutes } from "@/lib/auth-routes";

export type AccountFormState = { error?: string; success?: string };

function readText(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function completeOnboarding(
  _state: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const account = await getAccount();
  const dashboard = authRoutes[account.user.role].dashboard;
  if (account.user.role !== "customer" || account.address !== null) {
    redirect(dashboard);
  }

  const address = readText(form, "address");
  if (!address) return { error: "Enter your service address." };

  try {
    await db.insert(customerProfile)
      .values({ userId: account.user.id, address })
      .onConflictDoNothing({ target: customerProfile.userId });
  } catch {
    return { error: "Unable to save your address. Please try again." };
  }

  revalidatePath(dashboard);
  redirect(dashboard);
}

export async function saveSettings(
  _state: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const account = await getWorkspaceAccount();
  const name = readText(form, "name");
  const phone = readText(form, "phone");
  const address = readText(form, "address");

  if (!name || !phone) return { error: "Enter your full name and phone number." };
  if (account.user.role === "customer" && !address) {
    return { error: "Enter your service address." };
  }

  try {
    await db.transaction(async (trx) => {
      await trx.update(user)
        .set({ name, phone })
        .where(eq(user.id, account.user.id));

      if (account.user.role === "customer") {
        await trx.update(customerProfile)
          .set({ address })
          .where(eq(customerProfile.userId, account.user.id));
      }
    });
  } catch {
    return { error: "Unable to save your settings. Please try again." };
  }

  revalidatePath("/settings");
  revalidatePath(authRoutes[account.user.role].dashboard);
  return { success: "Settings saved." };
}
