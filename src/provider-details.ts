import { z } from "zod";

export const postalCode = z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9 -]{1,10}[A-Z0-9]$/, "Enter a valid postal code.");
export const phoneNumber = z.string().trim().regex(/^\+?[\d ()-]{7,24}$/, "Enter a phone number.").refine((phone) => phone.replace(/\D/g, "").length >= 7, "Enter at least seven digits.");
export const coverage = z.object({
  address: z.string().trim().min(1, "Enter your business address.").max(400),
  postalCodes: z.array(postalCode).min(1, "Enter at least one service postal code.").max(25, "Enter up to 25 postal codes."),
});
export const offeringSelection = z.object({
  serviceIds: z.array(z.uuid()).max(100),
  suggestion: z.string().trim().max(80),
}).refine(({ serviceIds, suggestion }) => serviceIds.length > 0 || suggestion.length > 0, "Choose a service or suggest a new category.");
export function formatProviderAddress(parts: { address: string; area?: string | null; city?: string | null; state?: string | null }) {
  return [parts.address, parts.area, parts.city, parts.state].map(part => part?.trim()).filter(Boolean).join(", ");
}
export const setupAnswer = z.discriminatedUnion("field", [
  z.object({ field: z.literal("phone"), phone: phoneNumber }),
  z.object({ field: z.literal("services"), offerings: offeringSelection }),
  z.object({ field: z.literal("address"), address: coverage.shape.address,
    area: z.string().trim().min(1, "Enter your area or locality.").max(100),
    city: z.string().trim().min(1, "Enter your city.").max(100),
    state: z.string().trim().min(1, "Enter your state.").max(100),
  }).refine(parts => formatProviderAddress(parts).length <= 400, "Keep the full address within 400 characters."),
  z.object({ field: z.literal("postalCodes"), postalCodes: coverage.shape.postalCodes }),
]);
export const timeSlot = z.object({ startsAt: z.iso.datetime(), endsAt: z.iso.datetime() })
  .refine(({ startsAt, endsAt }) => Date.parse(startsAt) > Date.now() && Date.parse(endsAt) > Date.parse(startsAt),
    "Choose a future start time and an end time after it.");

export function splitPostalCodes(value: string) {
  return [...new Set(value.split(",").map((code) => code.trim().toUpperCase()).filter(Boolean))];
}

export function mergePostalCodes(codes: string[], input: string) {
  return coverage.shape.postalCodes.safeParse([...new Set([...codes, ...splitPostalCodes(input)])]);
}

export const availabilityHours = { start: 8, end: 20 };
const hourInMilliseconds = 3_600_000;

export function availabilityHour(day: string, hour: number) {
  const startsAt = new Date(`${day}T${String(hour).padStart(2, "0")}:00:00+05:30`);
  return { startsAt, endsAt: new Date(startsAt.getTime() + hourInMilliseconds) };
}

export function isAvailabilityHour(startsAt: Date, endsAt: Date) {
  const localStart = startsAt.getTime() + 5.5 * hourInMilliseconds;
  const hour = new Date(localStart).getUTCHours();
  return localStart % hourInMilliseconds === 0 && hour >= availabilityHours.start && hour < availabilityHours.end
    && endsAt.getTime() - startsAt.getTime() === hourInMilliseconds;
}
