export const pilotPins = ["395001", "395003", "395007", "395009"];
export const pinPattern = /^[1-9][0-9]{5}$/;
export const serviceSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const formatBookingAmount = (paise: number) => rupees.format(paise / 100);

export function readPin(value: unknown) {
  const pin = typeof value === "string" || typeof value === "number" ? String(value) : "";
  return pinPattern.test(pin) ? pin : undefined;
}

export function readSlotSearch(search: Record<string, unknown>): { pin?: string; slot?: string } {
  return { pin: readPin(search.pin), slot: typeof search.slot === "string" && search.slot.length <= 30 ? search.slot : undefined };
}

export const serviceSections = [
  { slug: "cleaning", name: "Cleaning", title: "Cleaning essentials", description: "For the rooms and furniture you use every day.", keywords: "cleaner" },
  { slug: "plumbing", name: "Plumbing", title: "Plumbing services", description: "Taps, fixtures, and everyday leaks.", keywords: "plumber" },
  { slug: "carpentry", name: "Carpentry", title: "Carpentry services", description: "Doors, handles, and hardware.", keywords: "carpenter" },
  { slug: "appliance-repair", name: "Appliance Repair", title: "Appliance repair", description: "Help with everyday appliances.", keywords: "refrigerator fridge" },
];

export type StorefrontSearch = { category?: string; package?: string; q?: string };
export type CatalogPackage = { slug: string; category: string; name: string; description: string; minutes: number };

export function storefrontSearch(search: Record<string, unknown>): StorefrontSearch {
  return {
    category: typeof search.category === "string" && serviceSlugPattern.test(search.category) ? search.category : undefined,
    package: typeof search.package === "string" && search.package.length <= 80 && serviceSlugPattern.test(search.package) ? search.package : undefined,
    q: typeof search.q === "string" ? search.q.trim().slice(0, 80) || undefined : undefined,
  };
}

export function searchCatalog(packages: CatalogPackage[], query?: string) {
  const words = query?.toLowerCase().split(/\s+/) ?? [];
  const categories = [...serviceSections];
  for (const name of new Set(packages.map((item) => item.category))) {
    if (!categories.some((category) => category.name === name)) {
      categories.push({ slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, title: name, description: "", keywords: "" });
    }
  }
  return categories.map((category) => ({
    ...category,
    packages: packages.filter((item) => {
      if (item.category !== category.name) return false;
      const terms = `${category.name} ${category.keywords} ${item.name} ${item.description}`.toLowerCase();
      return words.every((word) => terms.includes(word));
    }),
  })).filter((category) => category.packages.length > 0);
}

const illustrations = new Set(["sofa-cleaning", "bathroom-cleaning", "kitchen-surface-cleaning", "tap-repair", "plumbing-inspection",
  "cabinet-hinge-repair", "carpentry-inspection", "refrigerator-repair"]);

export function serviceIllustration(slug: string) {
  return `/catalog/${illustrations.has(slug) ? slug : "general"}.svg`;
}
