import { __toESM } from "./_runtime.mjs";
import { Link } from "./_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "./_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "./_libs/lucide-react.mjs";
import { ActionForm, Badge, NativeSelect, NativeSelectOption, formValue, formatTime } from "./_ssr/request-list-B5_rMQlr.mjs";
import { Button, Card, CardContent, CardHeader, Route$9, cancelServiceBooking, checkServicePayment, rateServiceBooking, startServicePayment, verifyServicePayment } from "./_ssr/router-BWKJnLOW.mjs";
import { Alert, AlertDescription, Field, FieldLabel } from "./_ssr/input-IsoIm9Y6.mjs";
import { Textarea } from "./_ssr/textarea-Vtz7V_4_.mjs";
import { useWorkspaceUpdates } from "./_ssr/dashboard-common-CIf4vumU.mjs";
import { require_react } from "./_libs/react+react-dom.mjs";
import { formatBookingAmount } from "./_ssr/provider-details-BS4_tQES.mjs";
import { require_jsx_runtime } from "./_libs/react.mjs";
import { slotBookingLabels } from "./_ssr/slot-booking-status-0OXpsLVT.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_id-DnJWrjw_.js
var import_lucide_react = require_lucide_react();
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var checkoutScript;
function loadCheckout() {
	const browser = window;
	if (browser.Razorpay) return Promise.resolve(browser.Razorpay);
	checkoutScript ??= new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = "https://checkout.razorpay.com/v1/checkout.js";
		const fail = () => {
			script.remove();
			checkoutScript = void 0;
			reject(/* @__PURE__ */ new Error("Razorpay checkout could not load. Try again."));
		};
		script.onload = () => browser.Razorpay ? resolve(browser.Razorpay) : fail();
		script.onerror = fail;
		document.head.append(script);
	});
	return checkoutScript;
}
function BookingPaymentButton({ id, amount, packageName }) {
	const router = useRouter();
	const [ready, setReady] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => setReady(true), []);
	async function pay() {
		setBusy(true);
		setMessage("");
		try {
			const Razorpay = await loadCheckout();
			const order = await startServicePayment({ data: { id } });
			new Razorpay({
				key: order.keyId,
				order_id: order.orderId,
				amount: order.amount,
				currency: "INR",
				name: "Home Service",
				description: `${packageName} · Test Mode`,
				modal: { ondismiss: () => {
					setBusy(false);
					router.invalidate();
				} },
				handler: (result) => {
					verifyServicePayment({ data: {
						id,
						orderId: result.razorpay_order_id,
						paymentId: result.razorpay_payment_id,
						signature: result.razorpay_signature
					} }).catch(() => setMessage("Payment is awaiting verification. Use Check payment for the latest status.")).finally(() => {
						setBusy(false);
						router.invalidate();
					});
				}
			}).open();
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Checkout could not open. Try again.");
			setBusy(false);
			router.invalidate();
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid justify-items-start gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			disabled: !ready || busy,
			className: "h-11",
			onClick: () => void pay(),
			children: busy ? "Checking checkout…" : `Pay ${formatBookingAmount(amount)} in Test Mode`
		}), message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message }) })]
	});
}
function BookingStatus() {
	useWorkspaceUpdates();
	const booking = Route$9.useLoaderData();
	const { status } = booking;
	const canCancel = status === "searching" || status === "awaiting_payment";
	const canPay = status === "awaiting_payment" && booking.checkoutAvailable && booking.paymentStatus !== "review";
	const activeStep = status === "completed" ? 3 : status === "in_progress" ? 2 : status === "confirmed" ? Number(booking.codeRequested) : -1;
	const next = {
		searching: ["Waiting for a provider", `We’re waiting for a provider to accept by ${formatTime(booking.responseDeadline)}.`],
		awaiting_payment: ["Next · Pay to confirm", booking.holdUntil ? `${booking.provider} accepted. Your slot is held until ${formatTime(booking.holdUntil)}.` : "Pay to confirm your visit."],
		unmatched: ["Next · Choose a new time", "Try another slot to reach more providers."],
		hold_expired: ["Your slot was released", "Choose another time if you still need the service."],
		cancelled: ["Booking cancelled", "Your provider will no longer visit for this booking."],
		confirmed: ["Next · Provider arrival", booking.codeAvailable ? "Check your email for the arrival code. Share it with your provider once they arrive." : "When your provider arrives, they’ll request an arrival code by email. Share it once they’re at your door."],
		in_progress: ["Next · Confirm service completion", booking.codeAvailable ? "Check your email for the completion code. Share it only when you’re satisfied the work is complete." : "Once the work is complete, your provider will request a separate completion code by email."],
		completed: ["Service complete", booking.endedAt ? `Completion verified at ${formatTime(booking.endedAt)}.` : "Your visit is finished."]
	}[status];
	const tone = status === "cancelled" ? "negative" : status === "awaiting_payment" ? "warning" : status === "confirmed" || status === "completed" ? "success" : "secondary";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "storefront mx-auto grid max-w-2xl gap-5 px-4 py-8 sm:px-5 sm:py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "ghost",
			className: "h-11 justify-self-start",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/bookings",
				search: { status: status === "completed" ? "completed" : status === "cancelled" || status === "unmatched" || status === "hold_expired" ? "cancelled" : void 0 },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowLeft, { "aria-hidden": "true" }), " My bookings"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "gap-5 rounded-3xl border-[#e4ddec] bg-card shadow-[0_10px_24px_#3a1e5411] dark:border-border",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "px-4 sm:px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-10 shrink-0 place-items-center rounded-xl bg-[#f0eaf9] text-[#54427b] sm:size-12 dark:bg-[#302642] dark:text-[#d9c9fa]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Droplet, {
								className: "size-6",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl leading-tight font-extrabold tracking-tight sm:text-2xl",
							children: booking.packageName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
							dateTime: booking.startsAt.toISOString(),
							className: "text-xs text-muted-foreground sm:text-sm",
							children: formatTime(booking.startsAt)
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: tone,
						className: "h-auto px-2.5 py-1 font-semibold",
						role: "status",
						children: slotBookingLabels[status]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-5 px-4 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "booking-progress-heading",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "booking-progress-heading",
							className: "sr-only",
							children: "Booking progress"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "booking-checkpoints",
							"aria-labelledby": "booking-progress-heading",
							role: "list",
							children: [
								"Confirmed",
								"Arrival",
								"In service",
								"Completed"
							].map((label, index) => {
								const done = index < activeStep || status === "completed" && index === 3 || status === "cancelled" && Boolean(booking.confirmedAt) && index === 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									"data-state": done ? "done" : index === activeStep ? "current" : "pending",
									"aria-current": index === activeStep ? "step" : void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "booking-checkpoint",
										"aria-hidden": "true",
										children: done || index === 0 && activeStep === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Check, { size: 15 }) : index + 1
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [label, done && index !== activeStep && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sr-only",
										children: " (done)"
									})] })]
								}, label);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						className: "grid gap-1 rounded-xl bg-[#f7f3fb] p-3 text-sm text-[#514563] sm:p-4 dark:bg-[#292235] dark:text-[#d8cce8]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-foreground",
								children: next[0]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: next[1] }),
							booking.paymentStatus === "refund_pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"A full refund of ",
								formatBookingAmount(booking.paymentAmount),
								" is pending."
							] }),
							booking.paymentStatus === "refunded" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The full test payment was refunded." }),
							booking.paymentStatus === "review" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This payment needs review. Check with Home Service before making another payment." }),
							status === "awaiting_payment" && !booking.checkoutAvailable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Test checkout is temporarily unavailable." })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm sm:gap-x-5",
						children: [
							booking.provider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Provider"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "wrap-anywhere",
								children: booking.provider
							})] }),
							booking.confirmedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Visit address"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "wrap-anywhere",
								children: booking.address
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Visit PIN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: booking.postalCode }),
							booking.paymentStatus === "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Payment"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [formatBookingAmount(booking.paymentAmount), " · Test payment verified"] })] })
						]
					}),
					(canPay || status === "confirmed") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Confirmed bookings are non-refundable after payment."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start gap-3 empty:hidden",
						children: [
							canPay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingPaymentButton, {
								id: booking.id,
								amount: booking.paymentAmount,
								packageName: booking.packageName
							}),
							booking.checkoutAvailable && (booking.paymentStatus === "pending" || booking.paymentStatus === "refund_pending") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
								onAction: async () => checkServicePayment({ data: { id: booking.id } }),
								children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									variant: "outline",
									disabled: busy,
									className: "h-11",
									children: booking.paymentStatus === "refund_pending" ? "Check refund" : "Check payment"
								})
							}),
							canCancel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
								onAction: async () => cancelServiceBooking({ data: { id: booking.id } }),
								children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									disabled: busy,
									className: "h-11",
									children: "Cancel request"
								})
							}),
							(status === "unmatched" || status === "hold_expired" || status === "cancelled") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/book/service/$slug",
									params: { slug: booking.packageSlug },
									search: { pin: booking.postalCode },
									children: "Choose another time"
								})
							})
						]
					}),
					status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-3 border-t pt-4",
						"aria-labelledby": "visit-feedback-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "visit-feedback-title",
							className: "font-semibold",
							children: "Service feedback"
						}), booking.feedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									"Your rating · ",
									booking.feedback.rating,
									" / 5"
								]
							}), booking.feedback.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "wrap-anywhere whitespace-pre-wrap text-muted-foreground",
								children: booking.feedback.comment
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
							onAction: async (form) => rateServiceBooking({ data: {
								id: booking.id,
								rating: Number(formValue(form, "rating")),
								comment: formValue(form, "comment")
							} }),
							children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
								disabled: busy,
								className: "grid gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "visit-rating",
										children: "Rating"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelect, {
										id: "visit-rating",
										name: "rating",
										defaultValue: "",
										required: true,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelectOption, {
											value: "",
											disabled: true,
											children: "Choose a rating"
										}), [
											5,
											4,
											3,
											2,
											1
										].map((rating) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelectOption, {
											value: rating,
											children: [rating, " out of 5"]
										}, rating))]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "visit-comment",
										children: "Comment (optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "visit-comment",
										name: "comment",
										maxLength: 400
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										className: "min-h-11 justify-self-start",
										children: "Send feedback"
									})
								]
							})
						})]
					})
				]
			})]
		})]
	});
}
export { BookingStatus as component };
