export const providerPages = ["overview", "requests", "availability", "services", "profile"] as const;
export type ProviderPage = (typeof providerPages)[number];

export function isProviderPage(value: unknown): value is ProviderPage {
  return providerPages.some(page => page === value);
}
