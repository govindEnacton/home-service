export function visitHoldDeadline(proposedAt: Date, slotStartsAt: Date) {
  const twentyFourHoursLater = proposedAt.getTime() + 24 * 60 * 60 * 1_000;
  return new Date(Math.min(twentyFourHoursLater, slotStartsAt.getTime()));
}
