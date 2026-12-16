import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/provider/")({
  beforeLoad: () => {
    throw redirect({ to: "/provider/$view", params: { view: "availability" }, replace: true });
  },
});
