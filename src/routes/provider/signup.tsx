import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../../auth-form";
import { redirectSignedIn } from "../../auth.functions";

export const Route = createFileRoute("/provider/signup")({
  beforeLoad: () => redirectSignedIn(),
  component: () => <AuthForm role="provider" signup />,
});
