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
export const setupAnswer = z.discriminatedUnion("field", [
  z.object({ field: z.literal("phone"), phone: phoneNumber }),
  z.object({ field: z.literal("services"), offerings: offeringSelection }),
  z.object({ field: z.literal("address"), address: coverage.shape.address }),
  z.object({ field: z.literal("postalCodes"), postalCodes: coverage.shape.postalCodes }),
]);
export const timeSlot = z.object({ startsAt: z.iso.datetime(), endsAt: z.iso.datetime() })
  .refine(({ startsAt, endsAt }) => Date.parse(startsAt) > Date.now() && Date.parse(endsAt) > Date.parse(startsAt),
    "Choose a future start time and an end time after it.");

export function splitPostalCodes(value: string) {
  return [...new Set(value.split(",").map((code) => code.trim().toUpperCase()).filter(Boolean))];
}

// Both input and agenda use Indian Standard Time, independent of the device timezone.
export function readSlot(start: string, end: string) {
  const parse = (value: string) => {
    const date = new Date(value + "+05:30");
    if (!Number.isFinite(date.getTime())) throw new Error("Enter both a start and an end time.");
    return date.toISOString();
  };
  return { startsAt: parse(start), endsAt: parse(end) };
}
