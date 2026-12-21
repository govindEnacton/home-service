import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { redirect } from "@tanstack/react-router";
import { auth } from "@/lib/auth";
import { emailCustomerAuth, googleCustomerAuth } from "@/lib/customer-auth.server";

async function requireGuest() {
  const session = await auth.api.getSession({ headers: getRequestHeaders() });
  if (session?.user.role === "provider") {
    throw redirect({ to: "/provider/$view", params: { view: "overview" }, replace: true });
  }
  if (session?.user.role === "customer") throw redirect({ to: "/", replace: true });
  if (session) throw redirect({ to: "/dashboard", replace: true });
}

export const redirectSignedIn = createServerFn({ method: "GET" }).handler(requireGuest);

export const getCustomerSignIn = createServerFn({ method: "GET" }).handler(async () => {
  await requireGuest();
  return { google: Boolean(googleCustomerAuth), email: emailCustomerAuth };
});
