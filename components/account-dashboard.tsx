import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getWorkspaceAccount } from "@/lib/account";
import { authRoutes, type AccountRole } from "@/lib/auth-routes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AccountDashboard({ role }: { role: AccountRole }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Suspense fallback={<Skeleton className="h-28 w-full max-w-md" />}>
        <DashboardContent role={role} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({ role }: { role: AccountRole }) {
  const { user } = await getWorkspaceAccount();
  if (user.role !== role) {
    redirect(authRoutes[user.role].dashboard);
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle><h1>{authRoutes[role].label} dashboard</h1></CardTitle>
        <CardDescription>Signed in as {user.email}</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Welcome, {user.name}.</p>
      </CardContent>
    </Card>
  );
}
