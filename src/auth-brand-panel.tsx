import { House } from "lucide-react";
import { AuthCustomerMap, AuthProviderSchedule } from "./auth-panel-illustrations";
import "./auth-brand-panel.css";

const panels = {
  customer: {
    label: "Customer",
    title: "Find help for your home.",
    description: "Book local providers and track your service requests in one place.",
    Illustration: AuthCustomerMap,
  },
  provider: {
    label: "Provider",
    title: "Manage your service jobs.",
    description: "Respond to service requests and keep track of upcoming visits.",
    Illustration: AuthProviderSchedule,
  },
};

export function AuthBrandPanel({ role }: { role: keyof typeof panels }) {
  const { label, title, description, Illustration } = panels[role];

  return (
    <aside className="flex flex-col bg-neutral-950 px-7 py-6 text-neutral-50 lg:px-9 lg:py-9 xl:px-12 xl:py-10">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-lg border border-white/20">
            <House size={18} aria-hidden="true" />
          </span>
          Home Service
          <span className="ml-auto text-sm font-medium text-neutral-300 lg:hidden">{label}</span>
        </div>

        <div className="hidden flex-1 items-center py-9 lg:flex">
          <div className="grid w-full gap-7">
            <div
              aria-hidden="true"
              className="aspect-[3/2] max-h-[44svh] w-full overflow-hidden rounded-xl border border-white/15 bg-[#111]"
            >
              <Illustration />
            </div>
            <div className="space-y-3">
              <p className="text-3xl font-semibold tracking-tight text-balance xl:text-4xl">{title}</p>
              <p className="max-w-[42ch] text-sm leading-relaxed text-neutral-300 xl:text-base">{description}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
