import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBookingAmount, serviceIllustration, serviceSlugPattern, storefrontSearch } from "../../storefront-catalog";
import { StorefrontLocation } from "../../storefront-location";
import { getStorefrontService } from "../../workspace.functions";
import "../../storefront.css";

export const Route = createFileRoute("/services/$slug")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({ q: storefrontSearch(search).q }),
  loader: async ({ params }) => {
    if (params.slug.length > 80 || !serviceSlugPattern.test(params.slug)) throw notFound();
    const result = await getStorefrontService({ data: { slug: params.slug } });
    if (!result.entry) throw notFound();
    return { ...result, entry: result.entry };
  },
  headers: () => ({ "Cache-Control": "private, no-store" }),
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.entry.name ?? "Service"} · Home Service` }] }),
  component: ServiceDetail,
});

function ServiceDetail() {
  const { entry, pin, guestPinToSave, availability } = Route.useLoaderData();
  const { q } = Route.useSearch();
  const router = useRouter();
  const messages = {
    "no-pin": "Enter your PIN to check times near you.",
    "outside-pilot": `PIN ${pin} is outside the current Surat pilot area.`,
    "not-open": `Booking hasn’t opened for ${entry.name.toLowerCase()} yet.`,
    "no-times": `There are no ${entry.name} times for PIN ${pin} in the next 14 days. Try another PIN or browse other services.`,
    "available": `${entry.name} has available times for PIN ${pin}.`,
    "check-failed": "We couldn’t check availability just now. Try again.",
  };

  return <main className="storefront min-h-svh bg-[#f9f8fd] text-neutral-950">
    <div className="storefront-wrap grid gap-6 py-8 sm:py-12">
      <Button asChild variant="ghost" className="h-11 justify-self-start"><Link to="/" search={{ q }} hash="services"><ArrowLeft aria-hidden="true" /> Back to services</Link></Button>
      <div className="grid items-start gap-5 md:grid-cols-[1.15fr_1fr]">
        <section aria-labelledby="service-name" className="overflow-hidden rounded-3xl border border-[#e6e1f2] bg-white">
          <img src={serviceIllustration(entry.slug)} width={720} height={440} alt="" className="aspect-[1.63] w-full object-cover" />
          <div className="grid gap-3 p-5 sm:p-7">
            <p className="text-sm font-semibold text-[#50427b]">{entry.category}</p>
            <h1 id="service-name" className="storefront-heading">{entry.name}</h1>
            <p className="flex items-center gap-2 text-sm text-neutral-600"><Clock3 className="size-4" aria-hidden="true" /> About {entry.minutes} minutes</p>
            <p className="max-w-prose leading-relaxed text-neutral-700">{entry.description}</p>
            {entry.testAmount && <p className="text-sm font-semibold">{formatBookingAmount(entry.testAmount)} in Test Mode, after a provider accepts</p>}
          </div>
        </section>
        <Card aria-labelledby="availability-title" className="rounded-3xl border border-[#e6e1f2] bg-white shadow-none">
          <CardHeader><CardTitle><h2 id="availability-title">Availability</h2></CardTitle></CardHeader>
          <CardContent className="grid justify-items-start gap-4">
            <p role="status" className="text-sm leading-relaxed text-neutral-700">{messages[availability]}</p>
            <div className="flex flex-wrap gap-2">
              <StorefrontLocation pin={pin} guestPinToSave={guestPinToSave} />
              {availability === "available" && <Button asChild className="h-11"><Link to="/book/service/$slug" params={{ slug: entry.slug }} search={{ pin }}>See available times <ArrowRight aria-hidden="true" /></Link></Button>}
              {availability === "check-failed" && <Button variant="outline" className="h-11" onClick={() => void router.invalidate()}>Try again</Button>}
            </div>
            {(availability === "no-times" || availability === "outside-pilot" || availability === "not-open") &&
              <Link to="/" hash="services" className="text-sm font-semibold text-[#50427b] underline underline-offset-4">Browse other services</Link>}
          </CardContent>
        </Card>
      </div>
    </div>
  </main>;
}
