import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountForm } from "@/components/account-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getWorkspaceAccount } from "@/lib/account";

export const metadata: Metadata = { title: "Profile settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-xl p-6 md:p-10">
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <ProfileSettings />
      </Suspense>
    </div>
  );
}

async function ProfileSettings() {
  const { user: { name, email, phone, role }, address } = await getWorkspaceAccount();
  return <AccountForm mode="settings" user={{ name, email, phone, role }} address={address} />;
}
