// node_modules/.nitro/vite/services/ssr/assets/provider-pages-kvzs4PoZ.js
var providerPages = [
	"overview",
	"bookings",
	"feedback",
	"incoming-requests",
	"requests",
	"availability",
	"services",
	"profile"
];
function isProviderPage(value) {
	return providerPages.some((page) => page === value);
}
var bookingGroups = [
	"active",
	"completed",
	"cancelled"
];
function isBookingGroup(value) {
	return bookingGroups.some((group) => group === value);
}
function bookingGroup(request) {
	switch (request.status) {
		case "accepted":
		case "in_progress": return "active";
		case "completed": return "completed";
		case "ended_early": return "cancelled";
		case "cancelled": return request.respondedAt ? "cancelled" : void 0;
	}
}
function providerRequestLink(request) {
	const group = bookingGroup(request);
	return {
		to: "/provider/$view",
		params: { view: group ? "bookings" : request.status === "pending" ? "incoming-requests" : "requests" },
		search: group ? { status: group } : {},
		hash: `request-${request.id}`
	};
}
export { bookingGroup, bookingGroups, isBookingGroup, isProviderPage, providerPages, providerRequestLink };
