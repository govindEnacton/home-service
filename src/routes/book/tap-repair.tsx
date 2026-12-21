import { createFileRoute, redirect } from "@tanstack/react-router";
import { readSlotSearch } from "../../storefront-catalog";

export const Route = createFileRoute("/book/tap-repair")({
  validateSearch: readSlotSearch,
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/book/service/$slug", params: { slug: "tap-repair" }, search, replace: true });
  },
});
