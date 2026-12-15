import { createFileRoute } from "@tanstack/react-router";
import { getCustomerSignIn } from "../auth.functions";
import { CustomerSignIn } from "../customer-sign-in";

export const Route = createFileRoute("/signup")({
  beforeLoad: () => getCustomerSignIn(),
  component: Signup,
});

function Signup() {
  const { email, google } = Route.useRouteContext();
  return <CustomerSignIn emailAvailable={email} google={google} signup />;
}
