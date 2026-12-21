import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const originalFetch = globalThis.fetch;
const orders = new Map();
const payments = new Map();
const refunds = new Map();
const json = (data, status) => Response.json(data, { status });

globalThis.fetch = async (input, options) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== "https://api.razorpay.com") return originalFetch(input, options);
  const headers = new Headers(options?.headers);
  assert.equal(headers.get("authorization"), `Basic ${Buffer.from("rzp_test_playwright:playwright-razorpay-secret").toString("base64")}`);
  const [, version, resource, id, operation, itemId] = url.pathname.split("/");
  assert.equal(version, "v1");
  if (resource === "orders" && options?.method === "POST" && !id) {
    const body = JSON.parse(options.body);
    assert.equal(body.currency, "INR");
    assert.match(body.receipt, /^tap_[a-f0-9]{32}$/);
    assert.ok(![...orders.values()].some((order) => order.receipt === body.receipt), "One gateway order per booking");
    const order = { id: `order_${randomUUID().replaceAll("-", "")}`, ...body };
    orders.set(order.id, order);
    return json(order);
  }
  if (resource === "orders" && operation === "payments") {
    return json({ items: [...payments.values()].filter((item) => item.order_id === id) });
  }
  if (resource !== "payments") return json({}, 404);
  const order = orders.get(id?.replace(/^pay_/, "order_"));
  if (!order) return json({}, 404);
  if (!operation && options?.method === "GET") {
    const value = payments.get(id) ?? { id, order_id: order.id, amount: order.amount, currency: order.currency, status: "captured", amount_refunded: 0 };
    payments.set(id, value);
    return json(value);
  }
  const payment = payments.get(id);
  if (!payment) return json({}, 404);
  if (operation === "refund" && options?.method === "POST") {
    const key = headers.get("x-refund-idempotency");
    assert.ok(key);
    const { amount, speed } = JSON.parse(options.body);
    assert.equal(speed, "normal");
    assert.equal(amount, payment.amount);
    if (refunds.has(key)) return json(refunds.get(key));
    assert.equal(payment.amount_refunded, 0, "One full refund per payment");
    const value = { id: `rfnd_${id.slice(4)}`, payment_id: id, amount, currency: payment.currency, status: "processed" };
    refunds.set(key, value);
    payment.amount_refunded = amount;
    payment.status = "refunded";
    return json(value);
  }
  if (operation === "refunds") {
    const value = [...refunds.values()].find((refund) => refund.id === itemId && refund.payment_id === id);
    return json(value ?? {}, value ? 200 : 404);
  }
  return json({}, 404);
};
