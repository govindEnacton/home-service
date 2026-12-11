import { expect, test } from "@playwright/test";
import { visitHoldDeadline } from "../src/visit-hold";

const proposedAt = new Date("2030-04-05T10:00:00Z");

test("a visit far enough in the future can be held for 24 hours", () => {
  const deadline = visitHoldDeadline(proposedAt, new Date("2030-04-07T11:00:00Z"));
  expect(deadline.toISOString()).toBe("2030-04-06T10:00:00.000Z");
});

test("a visit starting sooner releases its hold at the slot start", () => {
  const deadline = visitHoldDeadline(proposedAt, new Date("2030-04-05T13:00:00Z"));
  expect(deadline.toISOString()).toBe("2030-04-05T13:00:00.000Z");
});
