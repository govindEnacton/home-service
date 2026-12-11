import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../../auth-form";

export const Route = createFileRoute("/provider/signup")({ component: () => <AuthForm role="provider" signup /> });
