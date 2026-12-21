import { array, discriminatedUnion, literal, object, string, uuid } from "../_libs/zod.mjs";
import { datetime } from "../_libs/zod2.mjs";
// node_modules/.nitro/vite/services/ssr/assets/provider-details-BS4_tQES.js
var pilotPins = [
	"395001",
	"395003",
	"395007",
	"395009"
];
var pinPattern = /^[1-9][0-9]{5}$/;
var serviceSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var rupees = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	maximumFractionDigits: 2,
	minimumFractionDigits: 0
});
var formatBookingAmount = (paise) => rupees.format(paise / 100);
function readPin(value) {
	const pin = typeof value === "string" || typeof value === "number" ? String(value) : "";
	return pinPattern.test(pin) ? pin : void 0;
}
function readSlotSearch(search) {
	return {
		pin: readPin(search.pin),
		slot: typeof search.slot === "string" && search.slot.length <= 30 ? search.slot : void 0
	};
}
var serviceSections = [
	{
		slug: "cleaning",
		name: "Cleaning",
		title: "Cleaning essentials",
		description: "For the rooms and furniture you use every day.",
		keywords: "cleaner"
	},
	{
		slug: "plumbing",
		name: "Plumbing",
		title: "Plumbing services",
		description: "Taps, fixtures, and everyday leaks.",
		keywords: "plumber"
	},
	{
		slug: "carpentry",
		name: "Carpentry",
		title: "Carpentry services",
		description: "Doors, handles, and hardware.",
		keywords: "carpenter"
	},
	{
		slug: "appliance-repair",
		name: "Appliance Repair",
		title: "Appliance repair",
		description: "Help with everyday appliances.",
		keywords: "refrigerator fridge"
	}
];
function storefrontSearch(search) {
	return {
		category: typeof search.category === "string" && serviceSlugPattern.test(search.category) ? search.category : void 0,
		package: typeof search.package === "string" && search.package.length <= 80 && serviceSlugPattern.test(search.package) ? search.package : void 0,
		q: typeof search.q === "string" ? search.q.trim().slice(0, 80) || void 0 : void 0
	};
}
function searchCatalog(packages, query) {
	const words = query?.toLowerCase().split(/\s+/) ?? [];
	const categories = [...serviceSections];
	for (const name of new Set(packages.map((item) => item.category))) if (!categories.some((category) => category.name === name)) categories.push({
		slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
		name,
		title: name,
		description: "",
		keywords: ""
	});
	return categories.map((category) => ({
		...category,
		packages: packages.filter((item) => {
			if (item.category !== category.name) return false;
			const terms = `${category.name} ${category.keywords} ${item.name} ${item.description}`.toLowerCase();
			return words.every((word) => terms.includes(word));
		})
	})).filter((category) => category.packages.length > 0);
}
var illustrations = /* @__PURE__ */ new Set([
	"sofa-cleaning",
	"bathroom-cleaning",
	"kitchen-surface-cleaning",
	"tap-repair",
	"plumbing-inspection",
	"cabinet-hinge-repair",
	"carpentry-inspection",
	"refrigerator-repair"
]);
function serviceIllustration(slug) {
	return `/catalog/${illustrations.has(slug) ? slug : "general"}.svg`;
}
var postalCode = string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9 -]{1,10}[A-Z0-9]$/, "Enter a valid postal code.");
var phoneNumber = string().trim().regex(/^\+?[\d ()-]{7,24}$/, "Enter a phone number.").refine((phone) => phone.replace(/\D/g, "").length >= 7, "Enter at least seven digits.");
var coverage = object({
	address: string().trim().min(1, "Enter your business address.").max(400),
	postalCodes: array(postalCode).min(1, "Enter at least one service postal code.").max(25, "Enter up to 25 postal codes.")
});
var offeringSelection = object({
	serviceIds: array(uuid()).max(100),
	suggestion: string().trim().max(80)
}).refine(({ serviceIds, suggestion }) => serviceIds.length > 0 || suggestion.length > 0, "Choose a service or suggest a new category.");
function formatProviderAddress(parts) {
	return [
		parts.address,
		parts.area,
		parts.city,
		parts.state
	].map((part) => part?.trim()).filter(Boolean).join(", ");
}
var setupAnswer = discriminatedUnion("field", [
	object({
		field: literal("phone"),
		phone: phoneNumber
	}),
	object({
		field: literal("services"),
		offerings: offeringSelection
	}),
	object({
		field: literal("address"),
		address: coverage.shape.address,
		area: string().trim().min(1, "Enter your area or locality.").max(100),
		city: string().trim().min(1, "Enter your city.").max(100),
		state: string().trim().min(1, "Enter your state.").max(100)
	}).refine((parts) => formatProviderAddress(parts).length <= 400, "Keep the full address within 400 characters."),
	object({
		field: literal("postalCodes"),
		postalCodes: coverage.shape.postalCodes
	})
]);
var timeSlot = object({
	startsAt: datetime(),
	endsAt: datetime()
}).refine(({ startsAt, endsAt }) => Date.parse(startsAt) > Date.now() && Date.parse(endsAt) > Date.parse(startsAt), "Choose a future start time and an end time after it.");
function splitPostalCodes(value) {
	return [...new Set(value.split(",").map((code) => code.trim().toUpperCase()).filter(Boolean))];
}
function mergePostalCodes(codes, input) {
	return coverage.shape.postalCodes.safeParse([.../* @__PURE__ */ new Set([...codes, ...splitPostalCodes(input)])]);
}
var availabilityHours = {
	start: 8,
	end: 20
};
var hourInMilliseconds = 36e5;
function availabilityHour(day, hour) {
	const startsAt = /* @__PURE__ */ new Date(`${day}T${String(hour).padStart(2, "0")}:00:00+05:30`);
	return {
		startsAt,
		endsAt: new Date(startsAt.getTime() + hourInMilliseconds)
	};
}
function isAvailabilityHour(startsAt, endsAt) {
	const localStart = startsAt.getTime() + 5.5 * hourInMilliseconds;
	const hour = new Date(localStart).getUTCHours();
	return localStart % hourInMilliseconds === 0 && hour >= availabilityHours.start && hour < availabilityHours.end && endsAt.getTime() - startsAt.getTime() === hourInMilliseconds;
}
export { availabilityHour, availabilityHours, coverage, formatBookingAmount, formatProviderAddress, isAvailabilityHour, mergePostalCodes, offeringSelection, phoneNumber, pilotPins, pinPattern, postalCode, readPin, readSlotSearch, searchCatalog, serviceIllustration, serviceSlugPattern, setupAnswer, splitPostalCodes, storefrontSearch, timeSlot };
