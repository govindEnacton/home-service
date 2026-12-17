import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../../auth-form";
import { redirectSignedIn } from "../../auth.functions";
import { isBookingGroup, isProviderPage, type BookingGroup, type ProviderPage } from "../../provider-pages";

export const Route = createFileRoute("/provider/login")({
  validateSearch: (search: Record<string, unknown>): { next?: ProviderPage; status?: BookingGroup } => ({
    next: isProviderPage(search.next) ? search.next : undefined,
    status: isBookingGroup(search.status) ? search.status : undefined,
  }),
  beforeLoad: () => redirectSignedIn(),
  component: ProviderLogin,
});

function ProviderLogin() {
  const { next, status } = Route.useSearch();
  return <AuthForm role="provider" next={next} bookingStatus={status} />;
}
