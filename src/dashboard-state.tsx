import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardError() {
  const router = useRouter();
  return <main className="mx-auto max-w-lg px-5 py-12">
    <Card>
      <CardHeader>
        <CardTitle><h1>Couldn’t load your dashboard</h1></CardTitle>
        <CardDescription>Try again to reload your profile and requests.</CardDescription>
      </CardHeader>
      <CardContent><Button onClick={() => void router.invalidate()}>Try again</Button></CardContent>
    </Card>
  </main>;
}

export function DashboardPending() {
  return <div className="mx-auto max-w-5xl space-y-4 p-8"><Skeleton className="h-9 w-56" /><Skeleton className="h-32 w-full" /></div>;
}
