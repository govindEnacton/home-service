import type { FormEvent } from "react";
import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Clock3, House, Plus, Search } from "lucide-react";
import { Accordion } from "radix-ui";
import { Button } from "@/components/ui/button";
import { CustomerAccountMenu } from "../customer-account-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { searchCatalog, serviceIllustration, storefrontSearch } from "../storefront-catalog";
import { StorefrontLocation } from "../storefront-location";
import { getStorefrontCatalog } from "../workspace.functions";
import "../storefront.css";

export const Route = createFileRoute("/")({
  validateSearch: storefrontSearch,
  beforeLoad: ({ search }) => {
    if (search.package) throw redirect({ to: "/services/$slug", params: { slug: search.package }, search: { q: search.q }, replace: true });
  },
  loader: () => getStorefrontCatalog(),
  headers: () => ({ "Cache-Control": "private, no-store" }),
  head: () => ({ meta: [{ title: "Home Service · Home services in Surat" }] }),
  component: Home,
});

const featured = [
  { slug: "cleaning", title: "A cleaner home", description: "Kitchen and bathroom cleaning", image: serviceIllustration("sofa-cleaning") },
  { slug: "plumbing", title: "Plumbing repairs", image: serviceIllustration("tap-repair") },
  { slug: "appliance-repair", title: "Appliance repair", image: serviceIllustration("refrigerator-repair") },
] as const;

const faq = [
  ["Which areas do you serve?", "We are starting in selected Surat PIN codes. Choose a service and check coverage for your location."],
  ["When do I need to sign in?", "You can browse services and check coverage as a guest. Sign in to open your bookings or manage your account."],
  ["What happens on an inspection visit?", "The professional looks at the issue and explains what they found. The visit covers the inspection itself."],
] as const;

function Home() {
  const search = Route.useSearch();
  const { pin, role, guestPinToSave, packages } = Route.useLoaderData();
  const router = useRouter();
  const results = searchCatalog(packages, search.q);

  function searchServices(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    void router.navigate({ to: "/", search: { q: q || undefined }, hash: "services" });
  }

  const bookings = role === "customer"
    ? <Link to="/bookings">My bookings</Link>
    : <Link to="/login" search={{ next: "bookings" }}>My bookings</Link>;

  return <div className="storefront min-h-svh bg-white text-neutral-950">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
    <header className="storefront-header sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="storefront-wrap storefront-header-inner">
        <Link to="/" search={{}} className="storefront-brand"><span className="storefront-mark"><House aria-hidden="true" /></span><span>Home Service</span></Link>
        <form role="search" action="/" onSubmit={searchServices} className="storefront-search">
          <Input key={search.q ?? ""} type="search" name="q" defaultValue={search.q} maxLength={80} aria-label="Search for a service" placeholder="Search for a service" className="h-11 rounded-full bg-neutral-100/70 pr-12 pl-4" />
          <Button type="submit" variant="ghost" size="icon" aria-label="Search services" className="absolute top-1/2 right-1 size-9 -translate-y-1/2 rounded-full active:translate-y-[-50%]"><Search aria-hidden="true" /></Button>
        </form>
        <div className="storefront-header-actions flex shrink-0 items-center gap-1.5 sm:gap-2">
          <StorefrontLocation pin={pin} guestPinToSave={guestPinToSave} />
          {role === "customer" ? <CustomerAccountMenu /> : <Button asChild className="h-11 rounded-full px-3.5">
            {role ? <Link to="/dashboard">Account</Link> : <Link to="/login" search={{ next: "storefront", ...search }}>Sign in</Link>}
          </Button>}
        </div>
      </div>
    </header>
    <main id="main-content">
      {!search.q && <section aria-labelledby="storefront-title" className="storefront-wrap pt-7 sm:pt-10">
        <h1 id="storefront-title" className="storefront-heading mb-5 sm:mb-7">Home services in Surat</h1>
        <div className="storefront-featured">
          {featured.map((item) => <a href={`#service-${item.slug}`} className="storefront-feature" key={item.slug}>
            <img src={item.image} width={720} height={440} alt="" />
            <span className="storefront-feature-copy">
              <span className="text-xl leading-tight font-semibold sm:text-2xl">{item.title}</span>
              {"description" in item && <span className="text-sm text-neutral-600">{item.description}</span>}
              <span className="storefront-feature-link">Explore services <ArrowRight className="storefront-arrow size-4" aria-hidden="true" /></span>
            </span>
          </a>)}
        </div>
      </section>}

      <div id="services" className="storefront-wrap storefront-scroll-target grid gap-9 pt-8 pb-12 sm:gap-12 sm:pt-11 sm:pb-16">
        {search.q && <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="storefront-heading wrap-anywhere">Results for “{search.q}”</h1>
          <Button asChild variant="outline" className="h-11"><Link to="/" search={{}}>Clear search</Link></Button>
        </div>}
        {!results.length && <p role="status" className="rounded-2xl border bg-neutral-50 p-5 text-sm text-neutral-700">No services matched. Try a service name such as “tap repair” or “cleaning”.</p>}
        {results.map((category) => <section key={category.slug} id={`service-${category.slug}`} aria-labelledby={`heading-${category.slug}`} className="storefront-scroll-target storefront-shelf">
          <div>
            <h2 id={`heading-${category.slug}`} className="storefront-heading storefront-category-title">{category.title}</h2>
            {category.description && <p className="mt-1.5 text-sm text-neutral-600">{category.description}</p>}
          </div>
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {category.packages.map((item) => <Card key={item.slug} className="storefront-package overflow-hidden rounded-2xl bg-white py-0 shadow-none">
              <Link to="/services/$slug" params={{ slug: item.slug }} search={{ q: search.q }} aria-label={`View ${item.name}`} className="block rounded-2xl">
                <img src={serviceIllustration(item.slug)} loading="lazy" width={720} height={440} alt="" className="aspect-[1.63] w-full object-cover" />
                <CardContent className="space-y-2 p-3 sm:p-4">
                  <h3 className="text-[0.95rem] leading-snug font-semibold sm:text-lg">{item.name}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-neutral-600 sm:text-sm"><Clock3 className="size-3.5 shrink-0" aria-hidden="true" />About {item.minutes} min</p>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#50427b]">View service <ChevronRight className="size-4" aria-hidden="true" /></span>
                </CardContent>
              </Link>
            </Card>)}
          </div>
        </section>)}
      </div>

      <section id="help" aria-labelledby="help-title" className="scroll-mt-16 border-t border-black/5 bg-neutral-100">
        <div className="storefront-wrap grid gap-6 py-12 sm:py-16 md:grid-cols-[1fr_1.45fr]">
          <h2 id="help-title" className="storefront-heading max-w-72">Frequently asked questions</h2>
          <Accordion.Root type="single" collapsible className="grid gap-2.5">
            {faq.map(([question, answer]) => <Accordion.Item key={question} value={question} className="rounded-xl border border-neutral-300 bg-white/65">
              <Accordion.Header><Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left text-sm font-semibold sm:px-5 sm:text-base">
                {question}<Plus className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
              </Accordion.Trigger></Accordion.Header>
              <Accordion.Content className="px-4 pb-4 text-sm leading-relaxed text-neutral-600 sm:px-5">{answer}</Accordion.Content>
            </Accordion.Item>)}
          </Accordion.Root>
        </div>
      </section>
    </main>
    <footer className="border-t border-neutral-800 bg-neutral-950 text-neutral-50">
      <div className="storefront-wrap grid grid-cols-2 gap-7 py-10 sm:grid-cols-[1.25fr_1fr_1fr] sm:py-14">
        <div className="col-span-2 sm:col-span-1">
          <Link to="/" search={{ category: undefined, package: undefined }} className="storefront-brand"><House aria-hidden="true" />Home Service</Link>
          <p className="mt-2 text-sm text-neutral-300">Home services in Surat.</p>
        </div>
        <nav aria-label="Service links" className="storefront-footer-links"><h2>Services</h2>
          {searchCatalog(packages).map((item) => <Link key={item.slug} to="/" search={{}} hash={`service-${item.slug}`}>{item.name}</Link>)}
        </nav>
        <nav aria-label="Account and help" className="storefront-footer-links"><h2>Account and help</h2>
          {bookings}<Link to="/provider/signup">Become a provider</Link><a href="#help">Frequently asked questions</a>
        </nav>
      </div>
    </footer>
  </div>;
}
