import { createFileRoute } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CustomerAccountNav } from "../customer-account-nav";
import { ProfileForm, useDashboardActions } from "../dashboard-common";
import { DashboardError, DashboardPending } from "../dashboard-state";
import { getCustomerProfile } from "../workspace.functions";

export const Route = createFileRoute("/profile")({
  loader: () => getCustomerProfile(),
  headers: () => ({ "Cache-Control": "private, no-store" }),
  head: () => ({ meta: [{ title: "Profile · Home Service" }] }),
  component: Profile,
  pendingComponent: DashboardPending,
  errorComponent: DashboardError,
});

function Profile() {
  const { profile, name, phone, inbox, email, canChangeEmail } = Route.useLoaderData();
  const { signOut, signOutError } = useDashboardActions("customer");
  return <div className="storefront min-h-svh bg-background">
    <CustomerAccountNav inbox={inbox} />
    <main className="mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-center justify-between gap-3"><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Profile</h1>{signOut}</div>
      {signOutError && <Alert variant="destructive"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
      <div className="max-w-xl"><ProfileForm address={profile?.address} phone={phone} name={name} defaultPostalCode={profile?.postalCode}
        email={email} canChangeEmail={canChangeEmail} /></div>
    </main>
  </div>;
}
