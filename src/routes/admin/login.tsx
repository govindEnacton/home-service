import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "../../auth-form";

export const Route = createFileRoute("/admin/login")({ component: () => <AuthForm role="admin" /> });
