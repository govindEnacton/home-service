export const slotBookingLabels = { searching: "Finding a provider", awaiting_payment: "Awaiting payment", unmatched: "No provider accepted",
  hold_expired: "Slot hold expired", cancelled: "Cancelled", confirmed: "Visit confirmed", in_progress: "In service", completed: "Completed" };

export type SlotBookingStatus = keyof typeof slotBookingLabels;
export const nonRefundableBooking = "Confirmed bookings are non-refundable after payment.";
