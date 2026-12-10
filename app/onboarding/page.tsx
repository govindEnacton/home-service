import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountForm } from "@/components/account-form";
import { getAccount } from "@/lib/account";
import { authRoutes } from "@/lib/auth-routes";

export const metadata: Metadata = { title: "Complete your profile" };

export default function OnboardingPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={null}>
          <CustomerOnboarding />
        </Suspense>
      </div>
    </main>
  );
}

async function CustomerOnboarding() {
  const { user: { name, email, phone, role }, address } = await getAccount();
  if (role !== "customer" || address !== null) {
    redirect(authRoutes[role].dashboard);
  }

  return <AccountForm mode="onboarding" user={{ name, email, phone, role }} address={address} />;
}
