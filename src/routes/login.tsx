import { createFileRoute } from "@tanstack/react-router";
import { getCustomerSignIn } from "../auth.functions";
import { CustomerSignIn } from "../customer-sign-in";
import { readPin, storefrontSearch, type StorefrontSearch } from "../storefront-catalog";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): StorefrontSearch & { error?: string; next?: "storefront" | "booking" | "tap-repair" | "bookings" | "profile"; slot?: string; pin?: string } => ({
    error: typeof search.error === "string" ? search.error : undefined,
    next: search.next === "storefront" || search.next === "booking" || search.next === "tap-repair" || search.next === "bookings" || search.next === "profile" ? search.next : undefined,
    slot: typeof search.slot === "string" && search.slot.length <= 30 ? search.slot : undefined,
    pin: readPin(search.pin),
    ...storefrontSearch(search),
  }),
  beforeLoad: () => getCustomerSignIn(),
  component: Login,
});

function Login() {
  const { email, google } = Route.useRouteContext();
  const { error, next, category, package: service, q, slot, pin } = Route.useSearch();
  const bookingSlug = next === "tap-repair" ? "tap-repair" : next === "booking" ? service : undefined;
  return <CustomerSignIn emailAvailable={email} google={google} error={error}
    destination={next === "bookings" ? "/bookings" : next === "profile" ? "/profile" : "/"}
    booking={bookingSlug ? { slug: bookingSlug, slot, pin } : undefined}
    storefront={next === "storefront" ? { category, package: service, q } : undefined} />;
}
