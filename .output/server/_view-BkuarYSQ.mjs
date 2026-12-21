import { __toESM } from "./_runtime.mjs";
import { Link, useNavigate } from "./_libs/@tanstack/react-router+[2...].mjs";
import { useHydrated, useRouter } from "./_libs/@tanstack/react-router+[...].mjs";
import { useLocation } from "./_libs/tanstack__react-router.mjs";
import { AddressPicker, MappedAddressInput, useDashboardActions } from "./_ssr/dashboard-common-CIf4vumU.mjs";
import { require_react } from "./_libs/react+react-dom.mjs";
import { require_lucide_react } from "./_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldGroup, FieldLabel, Input, Separator } from "./_ssr/input-IsoIm9Y6.mjs";
import { ZodError, array, object, string } from "./_libs/zod.mjs";
import { ActionForm, Badge, NativeSelect, NativeSelectOption, RequestList, StatusBadge, formValue, formatTime, requestStatusLabels } from "./_ssr/request-list-B5_rMQlr.mjs";
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle, Route$6, changeProviderPhone, completeProviderSetup, requestProviderEmailChange, respondToBookingOffer, saveAvailability, saveProfile, saveSetupAnswer, sendServiceVisitCode, setOfferingActive, submitOffering, suggestCategory, verifyServiceVisitCode } from "./_ssr/router-BWKJnLOW.mjs";
import { DashboardShell, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./_ssr/dashboard-shell-Cf5hPknG.mjs";
import { availabilityHour, availabilityHours, formatProviderAddress, isAvailabilityHour, mergePostalCodes, setupAnswer, splitPostalCodes } from "./_ssr/provider-details-BS4_tQES.mjs";
import { require_jsx_runtime } from "./_libs/react.mjs";
import { bookingGroup, bookingGroups, providerRequestLink } from "./_ssr/provider-pages-kvzs4PoZ.mjs";
import { Progress as Progress$1, ProgressIndicator } from "./_libs/radix-ui__react-progress.mjs";
import { cn } from "./_libs/cn.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_view-BkuarYSQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
function ProviderPinCodes({ codes, input, onCodesChange, onInputChange, disabled }) {
	const id = (0, import_react.useId)();
	const field = (0, import_react.useRef)(null);
	const [error, setError] = (0, import_react.useState)("");
	function addCodes(value, remaining = "") {
		const result = mergePostalCodes(codes, value);
		if (!result.success) {
			onInputChange([value, remaining].filter(Boolean).join(", "));
			setError(result.error.issues[0].message);
			return;
		}
		onCodesChange(result.data);
		onInputChange(remaining);
		setError("");
		field.current?.focus();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
			htmlFor: id,
			children: "Service PIN codes"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				id,
				ref: field,
				enterKeyHint: "done",
				placeholder: "380001",
				"aria-describedby": `${id}-hint${error ? ` ${id}-error` : ""}`,
				"aria-invalid": Boolean(error),
				value: input,
				disabled,
				onChange: (event) => {
					const value = event.target.value;
					const comma = value.lastIndexOf(",");
					if (comma >= 0 && value.slice(0, comma).trim()) addCodes(value.slice(0, comma), value.slice(comma + 1).trimStart());
					else {
						onInputChange(value);
						setError("");
					}
				},
				onKeyDown: (event) => {
					if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
					event.preventDefault();
					if (input.trim()) addCodes(input);
				}
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				disabled: disabled || !input.trim(),
				onClick: () => addCodes(input),
				children: "Add"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-hint`,
			className: "text-xs text-muted-foreground",
			children: "Press Enter or type a comma to add a PIN code. Select a code to remove it."
		}),
		error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-error`,
			role: "alert",
			className: "text-sm text-destructive",
			children: error
		}),
		codes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			"aria-label": "Selected PIN codes",
			className: "flex flex-wrap gap-2",
			children: codes.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				asChild: true,
				variant: "secondary",
				className: "h-8 cursor-pointer gap-2 rounded-md px-3 hover:bg-accent disabled:opacity-50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-label": `Remove PIN code ${code}`,
					disabled,
					onClick: () => {
						onCodesChange(codes.filter((item) => item !== code));
						setError("");
						field.current?.focus();
					},
					children: [code, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.X, { "aria-hidden": "true" })]
				})
			}) }, code))
		})
	] });
}
var statusLabels$1 = {
	pending: "Pending",
	approved: "Approved",
	rejected: "Rejected"
};
function ProviderProfile({ workspace, profile, emailVerificationFailed }) {
	const { viewer } = workspace;
	const password = (0, import_react.useRef)(null);
	const initials = viewer.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid max-w-6xl items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				size: "sm",
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Personal details" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							children: "Edit address"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
						className: "overflow-y-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
							className: "pr-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Business address and coverage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Update your address and the PIN codes you serve." })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderAddressForm, {
							address: profile.address,
							areas: workspace.areas
						})]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-sm font-semibold",
								children: initials
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "wrap-anywhere text-lg font-semibold tracking-tight",
									children: viewer.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: statusLabels$1[profile.approval] })]
							})]
						}),
						profile.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: profile.reason
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "grid gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs text-muted-foreground",
										children: "Sign-in email"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 wrap-anywhere font-medium",
										children: viewer.email
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs text-muted-foreground",
										children: "Contact number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 wrap-anywhere font-medium",
										children: viewer.phone ?? "Not added"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs text-muted-foreground",
										children: "Business address"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 wrap-anywhere font-medium",
										children: profile.address ?? "Not added"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs text-muted-foreground",
										children: "Service PIN codes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1",
										children: workspace.areas.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											"aria-label": "Service PIN codes",
											className: "flex flex-wrap gap-1.5",
											children: workspace.areas.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "secondary",
												className: "rounded-md px-2 tabular-nums",
												children: code
											}) }, code))
										}) : "None added"
									})]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				size: "sm",
				className: "min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Change contact details" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "@container space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
							success: "Phone number updated.",
							onAction: (form) => changeProviderPhone({ data: { phone: formValue(form, "phone") } }),
							children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
									htmlFor: "provider-phone",
									children: "Phone number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "provider-phone",
									name: "phone",
									type: "tel",
									autoComplete: "tel",
									defaultValue: viewer.phone ?? "",
									maxLength: 24,
									required: true,
									disabled: busy
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "justify-self-start @md:justify-self-auto",
									disabled: busy,
									variant: "outline",
									children: "Save phone number"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
						emailVerificationFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
							variant: "destructive",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: "That verification link could not be used. Request a new link or open it while signed in to the correct account." })
						}),
						workspace.canChangeEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
							success: "If the new address can be used, a verification link will arrive there. Your current email works until you confirm the change.",
							onAction: async (form) => {
								await requestProviderEmailChange({ data: {
									email: formValue(form, "email"),
									password: formValue(form, "password")
								} });
								if (password.current) password.current.value = "";
							},
							children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
								disabled: busy,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, {
									className: "gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
											htmlFor: "provider-new-email",
											children: "New email"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "provider-new-email",
											name: "email",
											type: "email",
											autoComplete: "email",
											required: true
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
											htmlFor: "provider-email-password",
											children: "Current password"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											ref: password,
											id: "provider-email-password",
											name: "password",
											type: "password",
											autoComplete: "current-password",
											required: true
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "outline",
											className: "self-start",
											children: "Send verification link"
										})
									]
								})
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Email changes are temporarily unavailable."
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderServices, { workspace })
		]
	});
}
function ProviderAddressForm({ address, areas }) {
	const [codes, setCodes] = (0, import_react.useState)(areas);
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-4 pb-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			success: "Profile saved.",
			onAction: async (form) => {
				const result = mergePostalCodes(codes, pinInput);
				if (!result.success) throw new Error(result.error.issues[0].message);
				await saveProfile({ data: {
					address: formValue(form, "address"),
					postalCodes: result.data
				} });
				setCodes(result.data);
				setPinInput("");
			},
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, {
				className: "gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MappedAddressInput, {
						id: "profile-address",
						label: "Profile address",
						defaultValue: address,
						disabled: busy
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderPinCodes, {
						codes,
						input: pinInput,
						onCodesChange: setCodes,
						onInputChange: setPinInput,
						disabled: busy
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "self-start",
						disabled: busy,
						children: "Save profile"
					})
				]
			})
		})
	});
}
function ServiceSelect({ catalog }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
		htmlFor: "offering",
		children: "Service"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelect, {
		className: "w-full",
		id: "offering",
		name: "serviceId",
		defaultValue: "",
		required: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelectOption, {
			value: "",
			disabled: true,
			children: "Choose a service"
		}), catalog.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelectOption, {
			value: item.id,
			children: item.name
		}, item.id))]
	}, catalog.map((item) => item.id).join(","))] });
}
function ProviderServices({ workspace }) {
	const available = workspace.catalog.filter((item) => !workspace.offerings.some((offering) => offering.id === item.id && offering.approval !== "rejected"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "offerings",
		size: "sm",
		className: "min-w-0 scroll-mt-20 lg:col-start-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Wrench, {
				size: 17,
				"aria-hidden": "true"
			}), "My services"]
		}) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "@container space-y-3",
			children: [
				workspace.offerings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid items-start gap-2 @md:grid-cols-2",
					children: workspace.offerings.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "min-w-0 space-y-2 rounded-lg border bg-muted/40 px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "min-w-0 wrap-anywhere font-medium",
										children: item.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: statusLabels$1[item.approval] }),
									!item.active && item.approval !== "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "negative",
										children: "Disabled"
									})
								]
							}), item.approval !== "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
								onAction: () => setOfferingActive({ data: {
									serviceId: item.id,
									active: !item.active
								} }),
								children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: item.active ? "destructive" : "outline",
									disabled: busy,
									className: item.active ? void 0 : "border-green-200 bg-green-50 text-green-800 hover:bg-green-100 hover:text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-200 dark:hover:bg-green-900 dark:hover:text-green-100",
									"aria-label": `${item.active ? "Disable" : "Enable"} ${item.name}`,
									children: item.active ? "Disable" : "Enable"
								})
							})]
						}), item.approval === "rejected" && item.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "wrap-anywhere text-xs text-destructive",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Reason"
								}),
								" · ",
								item.reason
							]
						})]
					}, item.id))
				}),
				workspace.offerings.length > 0 && available.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
				workspace.offerings.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Your services will appear here after you add them."
				}),
				available.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
					onAction: (form) => submitOffering({ data: { serviceId: formValue(form, "serviceId") } }),
					children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid max-w-lg items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceSelect, { catalog: available }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							children: "Add existing service"
						})]
					})
				})
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "categories",
		size: "sm",
		className: "min-w-0 lg:col-start-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Service requests" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [
				workspace.suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y",
					children: workspace.suggestions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "space-y-1 py-2 first:pt-0 last:pb-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-x-2 gap-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 wrap-anywhere",
								children: item.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: statusLabels$1[item.approval] })]
						}), item.approval === "rejected" && item.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "wrap-anywhere text-xs text-destructive",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: "Reason"
								}),
								" · ",
								item.reason
							]
						})]
					}, item.id))
				}),
				workspace.suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
					success: "Suggestion sent for review.",
					onAction: (form) => suggestCategory({ data: { name: formValue(form, "name") } }),
					children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid max-w-lg items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
							htmlFor: "category-name",
							children: "New category name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "category-name",
							name: "name",
							maxLength: 80,
							required: true
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							children: "Request new service"
						})]
					})
				})
			]
		})]
	})] });
}
function Progress({ value, className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress$1, {
		...props,
		value,
		className: cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressIndicator, {
			className: "h-full bg-primary transition-transform duration-300 ease-out",
			style: { transform: `translateX(-${100 - value}%)` }
		})
	});
}
var steps = [
	[
		"Contact",
		"What’s your contact number?",
		"Customers can call you after you accept their request."
	],
	[
		"Services",
		"Which services do you offer?",
		"Choose all the services you provide. An admin reviews each one."
	],
	[
		"Address",
		"What’s your business address?",
		"If you work from home, enter the address you work from."
	],
	[
		"Coverage",
		"Which PIN codes do you cover?",
		"Customers in these areas can find your approved services."
	],
	[
		"Review",
		"Review your details",
		"Check your answers before sending your profile and services for admin review."
	]
];
var addressFields = [
	{
		key: "address",
		label: "House number and street",
		autoComplete: "address-line1",
		maxLength: 400
	},
	{
		key: "area",
		label: "Area or locality",
		autoComplete: "address-line2",
		maxLength: 100
	},
	{
		key: "city",
		label: "City",
		autoComplete: "address-level2",
		maxLength: 100
	},
	{
		key: "state",
		label: "State or union territory",
		autoComplete: "address-level1",
		maxLength: 100
	}
];
var review = steps.length - 1;
var legacyDraft = object({
	phone: string(),
	services: array(string()),
	suggestion: string(),
	address: string(),
	codes: string()
});
function ProviderSetup({ workspace }) {
	const router = useRouter();
	const { draft, catalog, viewer } = workspace;
	const [answers, setAnswers] = (0, import_react.useState)({
		phone: draft?.phone ?? viewer.phone ?? "",
		services: draft?.serviceIds ?? [],
		suggestion: draft?.suggestion ?? "",
		address: draft?.address ?? "",
		area: draft?.area ?? "",
		city: draft?.city ?? "",
		state: draft?.state ?? "",
		codes: draft?.postalCodes ?? []
	});
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	const [revision, setRevision] = (0, import_react.useState)(draft?.revision ?? 0);
	const [step, setStep] = (0, import_react.useState)(() => {
		const missing = [
			draft?.phone,
			draft?.serviceIds,
			draft?.address,
			draft?.postalCodes
		].findIndex((value) => value == null);
		return missing === -1 ? review : missing;
	});
	const [open, setOpen] = (0, import_react.useState)(false);
	const autoOpen = (0, import_react.useRef)(void 0);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const heading = (0, import_react.useRef)(null);
	const legacyKey = `provider-setup:${viewer.id}`;
	const initialDraft = (0, import_react.useRef)(draft);
	(0, import_react.useEffect)(() => {
		try {
			const old = legacyDraft.safeParse(JSON.parse(sessionStorage.getItem(legacyKey) ?? "null"));
			if (old.success) {
				const saved = initialDraft.current;
				setAnswers({
					phone: saved?.phone ?? old.data.phone,
					address: saved?.address ?? old.data.address,
					services: saved?.serviceIds ?? old.data.services,
					suggestion: saved?.suggestion ?? old.data.suggestion,
					area: saved?.area ?? "",
					city: saved?.city ?? "",
					state: saved?.state ?? "",
					codes: saved?.postalCodes ?? splitPostalCodes(old.data.codes)
				});
			}
		} catch {}
		setReady(true);
		autoOpen.current = setTimeout(() => {
			if (!document.querySelector("[role=\"dialog\"][data-state=\"open\"]")) setOpen(true);
		}, 500);
		return () => clearTimeout(autoOpen.current);
	}, [legacyKey]);
	(0, import_react.useEffect)(() => {
		heading.current?.focus({ preventScroll: true });
	}, [step]);
	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		setError("");
		setBusy(true);
		try {
			if (step === review) {
				await completeProviderSetup({ data: { revision } });
				try {
					sessionStorage.removeItem(legacyKey);
				} catch {}
				await router.invalidate();
				document.querySelector("main h1")?.focus({ preventScroll: true });
				return;
			}
			let codes = answers.codes;
			if (step === 3) {
				const result = mergePostalCodes(codes, pinInput);
				if (!result.success) throw result.error;
				codes = result.data;
			}
			const options = [
				{
					field: "phone",
					phone: answers.phone
				},
				{
					field: "services",
					offerings: {
						serviceIds: answers.services,
						suggestion: answers.suggestion
					}
				},
				{
					field: "address",
					address: answers.address,
					area: answers.area,
					city: answers.city,
					state: answers.state
				},
				{
					field: "postalCodes",
					postalCodes: codes
				}
			];
			const answer = setupAnswer.parse(options[step]);
			const nextRevision = await saveSetupAnswer({ data: {
				revision,
				answer
			} });
			if (step === 3) {
				setAnswers({
					...answers,
					codes
				});
				setPinInput("");
			}
			setRevision(nextRevision);
			setStep(editing ? review : step + 1);
			setEditing(false);
		} catch (cause) {
			setError(cause instanceof ZodError ? cause.issues[0].message : cause instanceof Error ? cause.message : "Could not save your details. Try again.");
		} finally {
			setBusy(false);
		}
	}
	const [label, title, description] = steps[step];
	const reviewRows = [
		["Phone number", answers.phone.trim()],
		["Services", [...catalog.filter((s) => answers.services.includes(s.id)).map((s) => s.name), answers.suggestion.trim() && `Suggested: ${answers.suggestion.trim()}`].filter(Boolean).join(", ")],
		["Business address", formatProviderAddress(answers)],
		["Service PIN codes", answers.codes.join(", ")]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: (next) => {
			clearTimeout(autoOpen.current);
			if (!busy) setOpen(next);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: "Complete your provider profile to offer services."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					children: "Continue setup"
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "provider-setup-sheet w-full gap-0 overflow-hidden rounded-t-2xl data-[side=bottom]:h-[80dvh]",
			onOpenAutoFocus: (event) => {
				event.preventDefault();
				heading.current?.focus({ preventScroll: true });
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
					className: "h-1.5 shrink-0 rounded-none bg-border",
					value: (step + 1) / steps.length * 100,
					"aria-label": "Setup progress",
					getValueLabel: () => `Step ${step + 1} of ${steps.length}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 border-b py-4 pr-16 pl-6 sm:pl-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Provider setup" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-muted-foreground",
						children: [
							"Step ",
							step + 1,
							" of ",
							steps.length,
							" · ",
							label
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 flex-1 overflow-y-auto overscroll-contain",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "provider-setup-step mx-auto grid min-h-full w-full max-w-xl content-center gap-6 px-6 py-8 sm:px-8 sm:py-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								ref: heading,
								tabIndex: -1,
								className: "text-2xl font-semibold tracking-tight outline-none sm:text-3xl",
								children: title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: description })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
							onSubmit: submit,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
								disabled: !ready || busy,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, { children: [
									step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "setup-phone",
										children: "Phone number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "setup-phone",
										type: "tel",
										autoComplete: "tel",
										maxLength: 24,
										required: true,
										value: answers.phone,
										onChange: (e) => setAnswers({
											...answers,
											phone: e.target.value
										})
									})] }),
									step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										role: "group",
										"aria-label": "Services offered",
										className: "flex flex-wrap gap-2",
										children: catalog.map(({ id, name }) => {
											const selected = answers.services.includes(id);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: selected ? "default" : "outline",
												"aria-pressed": selected,
												onClick: () => setAnswers({
													...answers,
													services: selected ? answers.services.filter((s) => s !== id) : [...answers.services, id]
												}),
												children: [selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Check, { "aria-hidden": "true" }), name]
											}, id);
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
											htmlFor: "setup-suggestion",
											children: "Missing a service?"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "setup-suggestion",
											placeholder: "Suggest a category (optional)",
											maxLength: 80,
											value: answers.suggestion,
											onChange: (e) => setAnswers({
												...answers,
												suggestion: e.target.value
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "If approved, this service is added to My services automatically."
										})
									] })] }),
									step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-4 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "sm:col-span-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddressPicker, {
												disabled: !ready || busy,
												onSelect: (address) => {
													setAnswers((current) => ({
														...current,
														address: address.address.slice(0, 400) || current.address,
														area: address.area.slice(0, 100) || current.area,
														city: address.city.slice(0, 100) || current.city,
														state: address.state.slice(0, 100) || current.state
													}));
													setError("");
												}
											})
										}), addressFields.map(({ key, label, autoComplete, maxLength }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
											className: key === "address" || key === "area" ? "sm:col-span-2" : void 0,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
												htmlFor: `setup-${key}`,
												children: label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: `setup-${key}`,
												autoComplete,
												maxLength,
												required: true,
												value: answers[key],
												onChange: (e) => setAnswers({
													...answers,
													[key]: e.target.value
												})
											})]
										}, key))]
									}),
									step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderPinCodes, {
										codes: answers.codes,
										input: pinInput,
										onInputChange: (value) => {
											setPinInput(value);
											setError("");
										},
										onCodesChange: (codes) => {
											setAnswers((current) => ({
												...current,
												codes
											}));
											setError("");
										}
									}),
									step === review && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
										className: "divide-y",
										children: reviewRows.map(([name, value], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-4 py-3 first:pt-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
													className: "text-xs text-muted-foreground",
													children: name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
													className: "mt-1 wrap-anywhere font-medium",
													children: value
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: "ghost",
												size: "sm",
												"aria-label": `Edit ${name.toLowerCase()}`,
												onClick: () => {
													setError("");
													setEditing(true);
													setStep(i);
												},
												children: "Edit"
											})]
										}, name))
									}),
									error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
										variant: "destructive",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 border-t pt-4",
										children: [step > 0 && !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "ghost",
											onClick: () => {
												setError("");
												setStep(step - 1);
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowLeft, {}), "Back"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "submit",
											className: "ml-auto",
											children: [busy ? "Saving…" : editing ? "Save changes" : step === review ? "Submit for review" : "Continue", step < review && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, {})]
										})]
									})
								] })
							})
						})]
					}, step)
				})
			]
		})]
	});
}
var zone = "Asia/Kolkata";
var dayKey = new Intl.DateTimeFormat("en-CA", {
	timeZone: zone,
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
var label = (options) => new Intl.DateTimeFormat("en-IN", {
	...options,
	timeZone: zone
});
var weekday = label({ weekday: "short" });
var fullDay = label({
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric"
});
var weekRange = label({
	day: "numeric",
	month: "long",
	year: "numeric"
});
var clock = label({
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23"
});
var reservedTone = "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100";
var pastTone = "border-border bg-muted text-muted-foreground";
var idleTone = "border-border bg-card text-card-foreground";
var selectedTone = "border-blue-400 bg-blue-50 text-blue-950 dark:border-blue-600 dark:bg-blue-950 dark:text-blue-100";
var slotTones = {
	Available: "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100",
	Held: reservedTone,
	Booked: reservedTone,
	"In Progress": "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100",
	Past: pastTone,
	"Overlaps custom slot": pastTone,
	Completed: "border-slate-600 bg-slate-700 text-white dark:border-slate-400",
	"Ended Early": "border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950 dark:text-red-100"
};
var legend = [
	["Available", "Available"],
	["Held", "Held or booked"],
	["Completed", "Work done"]
];
var slotLayout = "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-2 py-2 text-center";
var slotGrid = "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4";
var asDate = (day) => /* @__PURE__ */ new Date(day + "T12:00:00Z");
function addDays(day, days) {
	const date = asDate(day);
	date.setUTCDate(date.getUTCDate() + days);
	return dayKey.format(date);
}
function NeedsResponse({ requests }) {
	const pending = requests.filter(({ status }) => status === "pending").sort((a, b) => (a.deadline?.getTime() ?? 1e400) - (b.deadline?.getTime() ?? 1e400));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
		className: "flex items-center gap-2 text-lg font-semibold",
		children: ["Needs response ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "secondary",
			children: pending.length
		})]
	}) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [pending.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y",
		children: pending.slice(0, 4).map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "space-y-2 py-3 first:pt-0 last:pb-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "line-clamp-2 wrap-anywhere font-semibold",
						children: request.description
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "Pending" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex flex-wrap items-center gap-1 text-xs text-muted-foreground",
					children: [
						request.serviceName,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.MapPin, {
							className: "size-3",
							"aria-hidden": "true"
						}),
						request.postalCode
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [request.deadline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Clock3, {
								className: "size-3",
								"aria-hidden": "true"
							}),
							"Reply by ",
							formatTime(request.deadline)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/provider/$view",
							params: { view: "incoming-requests" },
							hash: `request-${request.id}`,
							"aria-label": `Review ${request.description}`,
							children: ["Review ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, {})]
						})
					})]
				})
			]
		}, request.id))
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "You’re all caught up. New service requests will appear here."
	}), pending.length > 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		variant: "link",
		className: "mt-2 px-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/provider/$view",
			params: { view: "incoming-requests" },
			children: ["See all requests ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, {})]
		})
	})] })] });
}
function ProviderSchedule({ workspace }) {
	const router = useRouter();
	const [now, setNow] = (0, import_react.useState)(Date.now);
	const [day, setDay] = (0, import_react.useState)(() => dayKey.format(now));
	const [ready, setReady] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)({});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setReady(true);
		const timer = setInterval(() => setNow(Date.now()), 15e3);
		return () => clearInterval(timer);
	}, []);
	const firstDay = addDays(day, -((asDate(day).getUTCDay() + 6) % 7));
	const days = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
	const visits = /* @__PURE__ */ new Map();
	const offerVisits = /* @__PURE__ */ new Map();
	const windows = new Map(workspace.slots.map((slot) => [slot.startsAt.getTime(), slot]));
	for (const request of workspace.requests) {
		const visit = request.visit;
		if (!visit || !visit.confirmedAt && visit.holdUntil.getTime() <= now) continue;
		const start = visit.startsAt.getTime();
		visits.set(start, request);
		windows.set(start, {
			startsAt: visit.startsAt,
			endsAt: visit.endsAt,
			status: "available",
			reserved: true
		});
	}
	for (const offer of workspace.slotOffers) {
		if (offer.cancelledAt || !offer.endsAt || !offer.holdUntil || !offer.confirmedAt && offer.holdUntil.getTime() <= now) continue;
		const start = offer.startsAt.getTime();
		offerVisits.set(start, offer);
		windows.set(start, {
			startsAt: offer.startsAt,
			endsAt: offer.endsAt,
			status: "available",
			reserved: true
		});
	}
	const custom = [...windows.values()].filter(({ startsAt, endsAt }) => !isAvailabilityHour(startsAt, endsAt) && dayKey.format(startsAt) <= day && dayKey.format(endsAt.getTime() - 1) >= day).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
	const grid = Array.from({ length: availabilityHours.end - availabilityHours.start }, (_, index) => {
		const { startsAt, endsAt } = availabilityHour(day, index + availabilityHours.start);
		const existing = windows.get(startsAt.getTime());
		if (existing?.endsAt.getTime() === endsAt.getTime()) return {
			slot: existing,
			overlap: false
		};
		const overlap = custom.some((window) => window.startsAt < endsAt && window.endsAt > startsAt);
		return {
			slot: {
				startsAt,
				endsAt,
				status: "unavailable",
				reserved: false
			},
			overlap
		};
	});
	const canEdit = (slot) => ready && Boolean(workspace.profile) && !slot.reserved && slot.startsAt.getTime() > now;
	const isSelected = (slot) => draft[slot.startsAt.getTime()] ?? slot.status === "available";
	const editable = [...grid.filter((item) => !item.overlap).map((item) => item.slot), ...custom].filter(canEdit);
	const hourlySelected = grid.filter(({ slot, overlap }) => !overlap && !slot.reserved && slot.startsAt.getTime() > now && isSelected(slot)).length;
	const changes = editable.filter((slot) => isSelected(slot) !== (slot.status === "available"));
	const lockedEdits = Object.keys(draft).some((start) => !editable.some((slot) => slot.startsAt.getTime() === Number(start)));
	function selectDay(date) {
		if (date === day || saving) return;
		setDay(date);
		setDraft({});
		setSaved(false);
		setError("");
	}
	function selectSlots(slots, available) {
		setDraft((current) => {
			const next = { ...current };
			for (const slot of slots) {
				const start = slot.startsAt.getTime();
				if (available === (slot.status === "available")) delete next[start];
				else next[start] = available;
			}
			return next;
		});
		setSaved(false);
		setError("");
	}
	async function save() {
		if (saving || !changes.length) return;
		setSaving(true);
		setSaved(false);
		setError("");
		try {
			await saveAvailability({ data: changes.map((slot) => ({
				startsAt: slot.startsAt.toISOString(),
				endsAt: slot.endsAt.toISOString(),
				available: isSelected(slot)
			})) });
			await router.invalidate();
			setDraft({});
			setSaved(true);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not save availability. Try again.");
			await router.invalidate();
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b pb-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			tabIndex: -1,
			className: "text-3xl font-semibold tracking-tight sm:text-[2.5rem]",
			children: "Availability"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted-foreground sm:text-base",
			children: "Choose when you’re available for visits."
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			id: "availability",
			className: "min-w-0 rounded-2xl sm:[--card-spacing:--spacing(6)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "gap-4 border-b",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								className: "w-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
									htmlFor: "availability-date",
									children: "Select date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "availability-date",
									type: "date",
									value: day,
									disabled: !ready || saving,
									className: "h-10",
									onChange: (event) => {
										const date = event.currentTarget.value;
										if (/^\d{4}-\d{2}-\d{2}$/.test(date)) selectDay(date);
									}
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								role: "status",
								className: "text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "font-semibold text-foreground",
										children: hourlySelected
									}),
									" selected / ",
									grid.length,
									" hourly slots"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: weekRange.formatRange(asDate(firstDay), asDate(days[6]))
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "India Standard Time"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex shrink-0 gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "icon",
									"aria-label": "Previous week",
									disabled: !ready || saving,
									onClick: () => selectDay(addDays(day, -7)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronLeft, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "icon",
									"aria-label": "Next week",
									disabled: !ready || saving,
									onClick: () => selectDay(addDays(day, 7)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronRight, {})
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "group",
							"aria-label": "Select day",
							className: "grid grid-cols-7 gap-1",
							children: days.map((date) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: date === day ? "default" : "secondary",
								"aria-pressed": day === date,
								disabled: !ready || saving,
								"aria-label": fullDay.format(asDate(date)),
								onClick: () => selectDay(date),
								className: "h-auto min-w-0 flex-col gap-1 px-0 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-normal",
									children: weekday.format(asDate(date))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: Number(date.slice(-2))
								})]
							}, date))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold",
							"aria-live": "polite",
							children: fullDay.format(asDate(day))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Select the slots you can work, then save. Switching dates discards unsaved changes."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							"aria-label": "Slot status legend",
							className: "flex flex-wrap gap-2",
							children: legend.map(([status, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: cn("rounded-md border px-2 py-1 text-xs font-medium", slotTones[status] ?? idleTone),
								children: label
							}, status))
						}),
						!workspace.profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Complete your provider setup to manage availability."
						}),
						editable.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								disabled: saving || editable.every(isSelected),
								onClick: () => selectSlots(editable, true),
								children: "Select all"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								disabled: saving || !editable.some(isSelected),
								onClick: () => selectSlots(editable, false),
								children: "Clear all"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							"aria-label": "Hourly availability",
							className: slotGrid,
							children: grid.map(({ slot, overlap }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduleSlot, {
								slot,
								request: overlap ? void 0 : visits.get(slot.startsAt.getTime()),
								overlap,
								offer: overlap ? void 0 : offerVisits.get(slot.startsAt.getTime()),
								past: slot.startsAt.getTime() <= now,
								selected: isSelected(slot),
								saving,
								onToggle: !overlap && canEdit(slot) ? () => selectSlots([slot], !isSelected(slot)) : void 0
							}, slot.startsAt.toISOString()))
						}),
						custom.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold",
							children: "Custom slots"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							"aria-label": "Custom slots",
							className: slotGrid,
							children: custom.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScheduleSlot, {
								slot,
								request: visits.get(slot.startsAt.getTime()),
								past: slot.startsAt.getTime() <= now,
								offer: offerVisits.get(slot.startsAt.getTime()),
								selected: isSelected(slot),
								saving,
								onToggle: canEdit(slot) ? () => selectSlots([slot], !isSelected(slot)) : void 0
							}, slot.startsAt.toISOString()))
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardFooter, {
					className: "flex-wrap gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							disabled: saving || changes.length === 0,
							onClick: () => void save(),
							children: saving ? "Saving…" : "Save availability"
						}),
						saved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-sm text-muted-foreground",
							children: "Availability saved."
						}),
						lockedEdits && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-sm text-muted-foreground",
							children: "Some slots are now read-only and won’t be changed."
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
							variant: "destructive",
							className: "w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedsResponse, { requests: workspace.requests })]
	})] });
}
function ScheduleSlot({ slot, request, offer, past, overlap, selected, saving, onToggle }) {
	const { startsAt, endsAt } = slot;
	const range = dayKey.format(startsAt) === dayKey.format(endsAt) ? `${clock.format(startsAt)} – ${clock.format(endsAt)}` : `${formatTime(startsAt)} – ${formatTime(endsAt)}`;
	let status = slot.status === "available" ? "Available" : "Unavailable";
	if (past) status = "Past";
	if (overlap) status = "Overlaps custom slot";
	if (slot.reserved) status = "Held";
	if (request) status = request.status === "accepted" ? request.visit?.confirmedAt ? "Booked" : "Held" : requestStatusLabels[request.status];
	if (offer) status = offer.endedAt ? "Completed" : offer.startedAt ? "In Progress" : offer.confirmedAt ? "Booked" : "Held";
	const changed = Boolean(onToggle) && selected !== (slot.status === "available");
	const tone = changed ? selected ? selectedTone : idleTone : slotTones[status] ?? idleTone;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
		className: cn("min-w-0 rounded-lg border", tone),
		children: onToggle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "ghost",
			"aria-label": range,
			"aria-pressed": selected,
			disabled: saving,
			onClick: onToggle,
			className: cn(slotLayout, "h-full border-0 text-inherit whitespace-normal hover:bg-foreground/5 hover:text-inherit dark:hover:bg-foreground/10"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-semibold tabular-nums",
				children: range
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-1 text-xs",
				children: [selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Check, {
					"aria-hidden": "true",
					className: "size-3!"
				}), changed ? selected ? "Selected" : "Will be unavailable" : status]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: slotLayout,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-semibold tabular-nums",
					children: range
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: status === "Past" ? "sr-only" : "text-xs font-medium",
					children: status === "Past" ? "Elapsed" : status === "Completed" ? "Work done" : status
				}),
				request && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					...providerRequestLink(request),
					className: "line-clamp-2 text-xs wrap-anywhere underline underline-offset-2",
					children: request.description
				}),
				offer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/provider/$view",
					params: { view: "bookings" },
					search: { status: offer.endedAt ? "completed" : "active" },
					hash: `offer-${offer.id}`,
					className: "text-xs underline underline-offset-2",
					children: offer.packageName
				})
			]
		})
	});
}
var pages = [
	{
		label: "Overview",
		view: "overview",
		icon: import_lucide_react.LayoutDashboard
	},
	{
		label: "Bookings",
		view: "bookings",
		icon: import_lucide_react.ClipboardList
	},
	{
		label: "Feedback",
		view: "feedback",
		icon: import_lucide_react.Star
	},
	{
		label: "Incoming requests",
		view: "incoming-requests",
		icon: import_lucide_react.Inbox
	},
	{
		label: "Availability",
		view: "availability",
		icon: import_lucide_react.CalendarDays
	},
	{
		label: "Profile",
		view: "profile",
		icon: import_lucide_react.UserRound
	}
];
var bookingLabels = {
	active: "Active",
	completed: "Completed",
	cancelled: "Cancelled"
};
var bookingEmpty = {
	active: "Accepted bookings and visits in progress will appear here.",
	completed: "Completed visits will appear here.",
	cancelled: "Cancelled bookings and visits that ended early will appear here."
};
var statusLabels = {
	pending: "Pending",
	approved: "Approved",
	rejected: "Rejected"
};
function slotBookingGroup(offer) {
	if (offer.cancelledAt) return "cancelled";
	if (offer.endedAt) return "completed";
	return offer.holdUntil ? "active" : null;
}
function ProviderDashboard({ workspace, view = "overview", bookingStatus = "active", signOut, signOutError, emailVerificationFailed }) {
	const navigate = useNavigate();
	const [now, setNow] = (0, import_react.useState)(0);
	const profile = workspace.profile;
	const pending = workspace.requests.filter((request) => request.status === "pending" && (!request.deadline || request.deadline.getTime() > now));
	const incomingOffers = workspace.slotOffers.filter((offer) => !offer.holdUntil && offer.responseDeadline.getTime() > now);
	const upcomingOffers = workspace.incomingOffers.filter(({ deadline }) => deadline.getTime() > now);
	const incomingCount = pending.length + upcomingOffers.length;
	const nextExpiry = [...pending, ...upcomingOffers].reduce((next, { deadline }) => Math.min(next, deadline?.getTime() ?? 1e400), 1e400);
	(0, import_react.useEffect)(() => {
		if (!Number.isFinite(nextExpiry)) return;
		const remaining = nextExpiry - Date.now();
		const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, remaining));
		return () => window.clearTimeout(timer);
	}, [nextExpiry]);
	const bookings = workspace.requests.filter((request) => bookingGroup(request) === bookingStatus);
	const slotBookings = workspace.slotOffers.filter((offer) => slotBookingGroup(offer) === bookingStatus);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		workspace,
		pages: pages.map((page) => page.view === "incoming-requests" ? {
			...page,
			count: incomingCount
		} : page),
		view,
		signOut,
		signOutError,
		children: [
			view === "availability" && profile && profile.approval !== "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDescription, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: statusLabels[profile.approval] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: profile.approval === "pending" ? "Your provider profile is awaiting review. Customers can find you once your profile and a service are approved." : `Your profile needs an update. ${profile.reason ?? ""}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/provider/$view",
					params: { view: "profile" },
					className: "underline underline-offset-4",
					children: "View profile"
				})
			] }) }),
			view !== "availability" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				tabIndex: -1,
				className: "text-3xl font-semibold tracking-tight sm:text-4xl",
				children: view === "profile" ? "Profile" : view === "requests" ? "Requests" : pages.find((page) => page.view === view)?.label
			}),
			!profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderSetup, { workspace }, workspace.viewer.id),
			view === "availability" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderSchedule, { workspace }),
			view === "requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestList, {
				provider: true,
				requests: workspace.requests,
				slots: workspace.slots,
				showHeading: false
			}),
			view === "profile" && profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderProfile, {
				workspace,
				profile,
				emailVerificationFailed
			}),
			view === "incoming-requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotOffers, { offers: incomingOffers }), (pending.length > 0 || incomingOffers.length === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestList, {
				provider: true,
				requests: pending,
				slots: workspace.slots,
				showHeading: false,
				emptyMessage: "No incoming requests need a response.",
				onAccepted: async (request) => {
					await navigate({
						to: "/provider/$view",
						params: { view: "bookings" },
						search: { status: "active" },
						hash: `request-${request.id}`
					});
				}
			})] }),
			view === "bookings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Booking status",
					className: "flex flex-wrap gap-2",
					children: bookingGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: group === bookingStatus ? "default" : "outline",
						className: "min-h-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/provider/$view",
							params: { view: "bookings" },
							search: { status: group },
							"aria-current": group === bookingStatus ? "page" : void 0,
							children: bookingLabels[group]
						})
					}, group))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotOffers, { offers: slotBookings }),
				(bookings.length > 0 || slotBookings.length === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestList, {
					provider: true,
					requests: bookings,
					slots: workspace.slots,
					showHeading: false,
					emptyMessage: bookingEmpty[bookingStatus]
				})
			] }),
			view === "feedback" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderFeedback, { feedback: workspace.feedback }),
			view === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderOverview, {
				workspace,
				incomingCount
			})
		]
	});
}
function SlotOffers({ offers }) {
	const navigate = useNavigate();
	if (!offers.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-3",
		children: offers.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			id: `offer-${offer.id}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: offer.packageName }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					formatTime(offer.startsAt),
					" · PIN ",
					offer.pin
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "space-y-3",
				children: offer.cancelledAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "Cancelled" }) : offer.confirmedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: offer.endedAt ? "Completed" : offer.startedAt ? "In Progress" : "Confirmed visit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: offer.visitAddress
					})]
				}), offer.endedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Completion verified at ",
						formatTime(offer.endedAt),
						"."
					]
				}) : offer.paymentStatus === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotVisitActions, { offer }, offer.startedAt ? "completion" : "arrival") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Visit verification will be available when payment is verified."
				})] }) : offer.holdUntil ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Awaiting payment"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Slot held until ",
						formatTime(offer.holdUntil),
						"."
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
					onAction: async (form) => {
						const decision = form.get("decision") === "accept" ? "accept" : "decline";
						await respondToBookingOffer({ data: {
							id: offer.id,
							decision
						} });
						if (decision === "accept") await navigate({
							to: "/provider/$view",
							params: { view: "bookings" },
							search: { status: "active" }
						});
					},
					children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Respond by ",
							formatTime(offer.responseDeadline),
							"."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							name: "decision",
							value: "accept",
							disabled: busy,
							children: "Accept offer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							name: "decision",
							value: "decline",
							variant: "outline",
							disabled: busy,
							children: "Decline"
						})]
					})] })
				})
			})]
		}, offer.id))
	});
}
function SlotVisitActions({ offer }) {
	const navigate = useNavigate();
	const stage = offer.startedAt ? "completion" : "arrival";
	const inputId = `visit-code-${offer.id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3 border-t pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: stage === "arrival" ? "Verify arrival" : "Finish service"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: stage === "arrival" ? "Send the customer an arrival code when you reach the address. The code opens 30 minutes before the visit." : "Once the work is done, email the customer a separate completion code and ask them to share it."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
				success: `The ${stage} code was emailed to the customer.`,
				onAction: async () => sendServiceVisitCode({ data: {
					id: offer.id,
					stage
				} }),
				children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					variant: offer.codeExpiresAt ? "outline" : "default",
					disabled: busy,
					className: "min-h-11",
					children: [
						offer.codeExpiresAt ? "Resend" : "Email",
						" ",
						stage,
						" code"
					]
				})
			}),
			offer.codeExpiresAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
				onAction: async (form) => {
					await verifyServiceVisitCode({ data: {
						id: offer.id,
						stage,
						code: formValue(form, "visit-code").trim()
					} });
					if (stage === "completion") await navigate({
						to: "/provider/$view",
						params: { view: "bookings" },
						search: { status: "completed" },
						hash: `offer-${offer.id}`
					});
				},
				children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						className: "w-full max-w-48 gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
							htmlFor: inputId,
							children: stage === "arrival" ? "Arrival code" : "Completion code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: inputId,
							name: "visit-code",
							type: "text",
							inputMode: "numeric",
							autoComplete: "one-time-code",
							minLength: 6,
							maxLength: 6,
							pattern: "[0-9]{6}",
							required: true,
							disabled: busy,
							className: "h-11 tabular-nums"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: busy,
						className: "min-h-11",
						children: stage === "arrival" ? "Verify arrival" : "Verify completion"
					})]
				})
			})
		]
	});
}
function ProviderOverview({ workspace, incomingCount }) {
	const active = workspace.requests.filter((request) => bookingGroup(request) === "active").length + workspace.slotOffers.filter((offer) => slotBookingGroup(offer) === "active").length;
	const completed = workspace.requests.filter((request) => bookingGroup(request) === "completed").length + workspace.slotOffers.filter((offer) => slotBookingGroup(offer) === "completed").length;
	const profile = workspace.profile;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		incomingCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			className: "w-fit",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/provider/$view",
				params: { view: "incoming-requests" },
				children: [
					"Review incoming requests (",
					incomingCount,
					") ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 sm:grid-cols-2",
			children: ["active", "completed"].map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/provider/$view",
				params: { view: "bookings" },
				search: { status: group },
				className: "flex items-center justify-between gap-3 rounded-xl border bg-card p-4 hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [bookingLabels[group], " bookings"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-2xl font-semibold tabular-nums",
					children: group === "active" ? active : completed
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, {
					className: "size-4",
					"aria-hidden": "true"
				})]
			}, group))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-start gap-4 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeedsResponse, { requests: workspace.requests }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Service profile" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [profile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex flex-wrap items-center gap-2",
					children: ["Profile review ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: statusLabels[profile.approval] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						workspace.offerings.filter((item) => item.approval === "approved").length,
						" approved services · ",
						workspace.areas.length,
						" service PIN codes"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/provider/$view",
							params: { view: "availability" },
							children: "Manage availability"
						})
					}), profile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/provider/$view",
							params: { view: "profile" },
							hash: "offerings",
							children: "Manage services"
						})
					})]
				})]
			})] })]
		})
	] });
}
function ProviderFeedback({ feedback }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: feedback.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "divide-y",
		children: feedback.map((review) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "space-y-2 py-3 first:pt-0 last:pb-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "wrap-anywhere font-semibold",
						children: review.serviceName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "wrap-anywhere text-muted-foreground",
						children: [
							review.customerName,
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
								dateTime: review.createdAt.toISOString(),
								children: formatTime(review.createdAt)
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-sm font-medium tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Star, {
							className: "size-4",
							"aria-hidden": "true"
						}),
						review.rating,
						" / 5"
					]
				})]
			}), review.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "wrap-anywhere whitespace-pre-wrap",
				children: review.comment
			})]
		}, review.requestId))
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "No feedback yet. Customer ratings and comments for completed services will appear here."
	}) }) });
}
function ProviderPage() {
	const { workspace, view } = Route$6.useLoaderData();
	const actions = useDashboardActions(workspace.role);
	const { error, status } = Route$6.useSearch();
	const hash = useLocation({ select: (location) => location.hash });
	const linked = useHydrated() && view === "bookings" && !status ? workspace.requests.find((request) => hash === `request-${request.id}`) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProviderDashboard, {
		workspace,
		view,
		...actions,
		bookingStatus: status ?? (linked ? bookingGroup(linked) : void 0),
		emailVerificationFailed: Boolean(error)
	});
}
export { ProviderPage as component };
