import { createFileRoute } from "@tanstack/react-router";
import { getCustomerSignIn } from "../auth.functions";
import { CustomerSignIn } from "../customer-sign-in";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { error?: string } => ({
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  beforeLoad: () => getCustomerSignIn(),
  component: Login,
});

function Login() {
  const { email, google } = Route.useRouteContext();
  const { error } = Route.useSearch();
  return <CustomerSignIn emailAvailable={email} google={google} error={error} />;
}
