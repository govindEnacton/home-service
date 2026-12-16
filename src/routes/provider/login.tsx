import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../../auth-form";
import { redirectSignedIn } from "../../auth.functions";
import { isProviderPage } from "../../provider-pages";

export const Route = createFileRoute("/provider/login")({
  validateSearch: (search: Record<string, unknown>) => ({ next: isProviderPage(search.next) ? search.next : undefined }),
  beforeLoad: () => redirectSignedIn(),
  component: ProviderLogin,
});

function ProviderLogin() {
  return <AuthForm role="provider" next={Route.useSearch().next} />;
}
