import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldGroup, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
import { ActionForm, Badge, RequestList, StatusBadge, formValue, formatTime, requestStatusLabels } from "./request-list-B5_rMQlr.mjs";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Route$16, markInboxRead, reviewCategory, reviewProvider, submitRequest } from "./router-BWKJnLOW.mjs";
import { MappedAddressInput, ProfileForm, useDashboardActions } from "./dashboard-common-CIf4vumU.mjs";
import { Link, useNavigate } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useHydrated } from "../_libs/@tanstack/react-router+[...].mjs";
import { DashboardShell, Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./dashboard-shell-Cf5hPknG.mjs";
import { Textarea } from "./textarea-Vtz7V_4_.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dashboard-BvJXvVAt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var postalPattern = "[A-Za-z0-9][A-Za-z0-9 \\-]{1,10}[A-Za-z0-9]";
var serviceIcons = /* @__PURE__ */ new Map([
	["carpentry", import_lucide_react.Hammer],
	["plumbing", import_lucide_react.Droplet],
	["cleaning", import_lucide_react.Sparkles]
]);
var pages = [
	{
		label: "Overview",
		view: "overview",
		icon: import_lucide_react.House
	},
	{
		label: "My requests",
		view: "requests",
		icon: import_lucide_react.ClipboardList
	},
	{
		label: "Profile",
		view: "profile",
		icon: import_lucide_react.UserRound
	}
];
function CustomerDashboard({ workspace, search, profileForm, signOut, signOutError }) {
	const navigate = useNavigate({ from: "/dashboard" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		workspace,
		pages,
		view: search.view,
		signOut,
		signOutError,
		children: search.view === "requests" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl font-semibold tracking-tight",
			children: "My requests"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestList, {
			requests: workspace.requests,
			showHeading: false,
			onRetry: (request) => {
				navigate({ search: {
					view: "overview",
					serviceId: request.serviceId,
					postalCode: request.postalCode ?? void 0,
					retry: request.id
				} });
			}
		})] }) : search.view === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-semibold tracking-tight",
				children: "Profile"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-xl",
				children: profileForm
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					search: (current) => ({
						...current,
						view: "overview"
					}),
					children: "Back to overview"
				})
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overview, {
			workspace,
			search
		})
	});
}
function Overview({ workspace, search }) {
	const navigate = useNavigate({ from: "/dashboard" });
	const ready = useHydrated();
	const [searching, setSearching] = (0, import_react.useState)(false);
	const [selected, setSelected] = (0, import_react.useState)();
	const trigger = (0, import_react.useRef)(null);
	const postalField = (0, import_react.useRef)(null);
	const bookingPostalField = (0, import_react.useRef)(null);
	const service = workspace.catalog.find((item) => item.id === search.serviceId);
	const retry = workspace.requests.find((request) => request.id === search.retry);
	const recent = workspace.requests.find(({ status }) => status === "accepted" || status === "in_progress" || status === "pending") ?? workspace.requests[0];
	async function findProviders(serviceId) {
		const postalCode = postalField.current?.validity.valid ? postalField.current.value.trim().toUpperCase() : void 0;
		setSearching(true);
		try {
			await navigate({
				search: {
					view: "overview",
					serviceId,
					postalCode
				},
				resetScroll: false
			});
		} finally {
			setSearching(false);
		}
		if (!postalCode) postalField.current?.focus();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-semibold tracking-tight sm:text-4xl",
				children: "Find home services"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground sm:text-base",
				children: "Choose a service to find approved providers in your area."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "link",
				className: "mt-1 px-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					hash: "services",
					children: ["Browse service packages ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
				})
			})
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_17rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "discovery",
				className: "min-w-0 space-y-6",
				"aria-labelledby": "services",
				"aria-busy": searching,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]",
							onSubmit: (event) => {
								event.preventDefault();
								findProviders(service?.id);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "search-postal",
								children: "Job postal code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								ref: postalField,
								id: "search-postal",
								name: "postalCode",
								defaultValue: search.postalCode ?? workspace.profile?.postalCode ?? "",
								pattern: postalPattern,
								maxLength: 12,
								placeholder: "Enter postal code",
								required: true
							}, search.postalCode)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: !ready || searching,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Search, { "aria-hidden": "true" }), searching ? "Updating…" : service ? "Find providers" : "Set postal code"]
							})]
						}) })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "services",
						className: "text-xl font-semibold tracking-tight",
						children: "Services"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3",
						children: workspace.catalog.map((item) => {
							const Icon = serviceIcons.get(item.name.toLowerCase()) ?? import_lucide_react.Wrench;
							const active = service?.id === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: active ? "default" : "outline",
								className: "h-auto min-h-22 min-w-0 flex-col items-start justify-center gap-2 px-3 py-3 text-left whitespace-normal",
								"aria-pressed": active,
								disabled: !ready || searching,
								onClick: () => void findProviders(item.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "wrap-anywhere",
									children: item.name
								})]
							}, item.id);
						})
					})] }),
					service && !search.postalCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						role: "status",
						children: [
							"Enter your job postal code to find ",
							service.name.toLowerCase(),
							" providers."
						]
					}),
					service && search.postalCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-xl font-semibold tracking-tight",
							children: [
								service.name,
								" providers in ",
								search.postalCode
							]
						}),
						!workspace.matches.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							role: "status",
							children: "No approved providers match this service and postal code. Try a different service or postal code."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2",
							children: workspace.matches.map((match) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "min-w-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									size: "sm",
									className: "h-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
										className: "min-w-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex min-w-0 items-start gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold",
												"aria-hidden": "true",
												children: match.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "P"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "wrap-break-word",
													children: match.name
												}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: service.name })]
											})]
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "mt-auto space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "flex items-start gap-2 text-sm text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.CalendarDays, {
												className: "mt-0.5 size-4 shrink-0",
												"aria-hidden": "true"
											}), match.nextSlot ? `Next slot ${formatTime(match.nextSlot)}` : "No upcoming slots listed"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											className: "w-full justify-between",
											onClick: (event) => {
												trigger.current = event.currentTarget;
												setSelected({
													...match,
													serviceId: service.id,
													serviceName: service.name,
													requestId: crypto.randomUUID()
												});
											},
											children: ["Book provider ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
										})]
									})]
								})
							}, match.providerId))
						})
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				"aria-label": "Request summary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					size: "sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "My requests" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [recent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "line-clamp-2 wrap-break-word text-sm font-medium",
									children: recent.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [recent.otherName, recent.visit && ` · ${formatTime(recent.visit.startsAt)}`]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: requestStatusLabels[recent.status] })
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Your requests will appear here after you book a provider."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "w-full justify-between",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/dashboard",
								search: (search) => ({
									...search,
									view: "requests"
								}),
								children: ["View requests ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
							})
						})]
					})]
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
			open: Boolean(selected),
			onOpenChange: (open) => {
				if (open) return;
				setSelected(void 0);
				if (search.retry) navigate({
					search: (current) => ({
						...current,
						retry: void 0
					}),
					replace: true,
					resetScroll: false
				});
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
				className: "w-full overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md",
				onCloseAutoFocus: (event) => {
					if (trigger.current?.isConnected) {
						event.preventDefault();
						trigger.current.focus();
					}
				},
				children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
					className: "px-5 pt-5 pr-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, { children: ["Book ", selected.name] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: [selected.serviceName, " · The provider will respond and propose a time."] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 pb-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
						onAction: async (form) => {
							await submitRequest({ data: {
								requestId: selected.requestId,
								serviceId: selected.serviceId,
								providerId: selected.providerId,
								name: formValue(form, "name"),
								phone: formValue(form, "phone"),
								postalCode: formValue(form, "postalCode"),
								address: formValue(form, "address"),
								description: formValue(form, "description"),
								saveDefault: form.has("saveDefault")
							} });
							setSelected(void 0);
							await navigate({ search: (current) => ({
								...current,
								view: "requests",
								retry: void 0
							}) });
						},
						children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
							disabled: busy,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, {
								className: "gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "booking-name",
										children: "Full name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "booking-name",
										name: "name",
										defaultValue: workspace.viewer.name,
										autoComplete: "name",
										maxLength: 100,
										required: true
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "booking-phone",
										children: "Phone number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "booking-phone",
										name: "phone",
										defaultValue: workspace.viewer.phone ?? "",
										type: "tel",
										autoComplete: "tel",
										maxLength: 24,
										required: true
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MappedAddressInput, {
										id: "job-address",
										label: "Job address",
										defaultValue: retry?.address ?? workspace.profile?.address,
										postalField: bookingPostalField,
										disabled: busy
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "booking-postal",
										children: "Job postal code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										ref: bookingPostalField,
										id: "booking-postal",
										name: "postalCode",
										defaultValue: search.postalCode,
										autoComplete: "postal-code",
										pattern: postalPattern,
										maxLength: 12,
										required: true
									})] }),
									workspace.profile?.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
										orientation: "horizontal",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "save-default",
											name: "saveDefault",
											type: "checkbox",
											className: "size-4 min-h-0 shrink-0 p-0"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
											htmlFor: "save-default",
											children: "Save this as my default address"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
										htmlFor: "description",
										children: "Work description"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "description",
										name: "description",
										defaultValue: retry?.description,
										maxLength: 1e3,
										required: true
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: busy ? "Sending…" : "Send request" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetClose, {
											asChild: true,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												type: "button",
												variant: "ghost",
												children: "Cancel"
											})
										})]
									})
								]
							})
						})
					})
				})] })
			})
		})
	] });
}
function Dashboard() {
	const workspace = Route$16.useLoaderData();
	const search = Route$16.useSearch();
	const { signOut, signOutError } = useDashboardActions(workspace.role);
	if (workspace.role === "customer") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerDashboard, {
		workspace,
		search: {
			...search,
			view: search.view === "requests" || search.view === "profile" ? search.view : "overview"
		},
		signOut,
		signOutError,
		profileForm: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileForm, {
			address: workspace.profile?.address,
			phone: workspace.viewer.phone,
			name: workspace.viewer.name,
			defaultPostalCode: workspace.profile?.postalCode
		})
	});
	const unread = workspace.inbox.filter((item) => !item.readAt).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "border-b bg-card",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.House, {
					className: "size-5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-foreground",
					children: "Home Service"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden max-w-40 truncate text-sm text-muted-foreground sm:inline",
					children: workspace.viewer.name
				}), signOut]
			})]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-6xl gap-6 px-5 py-6 sm:px-8 sm:py-9 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			"aria-label": "Dashboard sections",
			className: "flex flex-wrap items-start gap-2 lg:sticky lg:top-6 lg:flex-col lg:self-start",
			children: [
				["profiles", "Provider profiles"],
				["offerings", "Service offerings"],
				["categories", "Category suggestions"],
				["inbox", "Notifications"]
			].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `#${id}`,
					children: [label, id === "inbox" && unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						"aria-label": `${unread} unread`,
						children: unread
					})]
				})
			}, id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "min-w-0 space-y-7",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b pb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold tracking-tight sm:text-4xl",
						children: "Provider approvals"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground sm:text-base",
						children: "Review profiles and offerings before they appear in search."
					})]
				}),
				signOutError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
					variant: "destructive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: "Could not sign out. Try again." })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDashboard, { workspace }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { items: workspace.inbox })
			]
		})]
	})] });
}
function ReviewForm(target) {
	const reasonId = (0, import_react.useId)();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
		onAction: (form) => {
			const decision = formValue(form, "decision") === "rejected" ? "rejected" : "approved";
			const reason = formValue(form, "reason");
			return "categoryId" in target ? reviewCategory({ data: {
				id: target.categoryId,
				decision,
				reason
			} }) : reviewProvider({ data: {
				...target,
				decision,
				reason
			} });
		},
		children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					className: "w-full flex-1 basis-52",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
						htmlFor: reasonId,
						children: "Reason for rejection"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: reasonId,
						name: "reason",
						maxLength: 400
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					name: "decision",
					value: "approved",
					disabled: busy,
					children: "categoryId" in target ? "Approve category" : target.serviceId ? "Approve offering" : "Approve profile"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					name: "decision",
					value: "rejected",
					disabled: busy,
					children: "Reject"
				})
			]
		})
	});
}
function AdminDashboard({ workspace }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			id: "profiles",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ShieldCheck, {
					size: 17,
					"aria-hidden": "true"
				}), "Provider profiles"]
			}) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: workspace.profiles.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y",
				children: workspace.profiles.map((profile) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "space-y-2 py-4 first:pt-0 last:pb-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: profile.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "Pending" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: [profile.address, profile.phone].filter(Boolean).join(" · ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewForm, { providerId: profile.providerId })
					]
				}, profile.providerId))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No provider profiles are waiting for review."
			}) })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			id: "offerings",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Wrench, {
					size: 17,
					"aria-hidden": "true"
				}), "Service offerings"]
			}) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: workspace.offerings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y",
				children: workspace.offerings.map((offer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "space-y-2 py-4 first:pt-0 last:pb-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								offer.serviceName,
								" · ",
								offer.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "Pending" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewForm, {
						providerId: offer.providerId,
						serviceId: offer.serviceId
					})]
				}, `${offer.providerId}/${offer.serviceId}`))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No service offerings are waiting for review."
			}) })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			id: "categories",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Category suggestions" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: workspace.suggestions.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y",
				children: workspace.suggestions.map((suggestion) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "space-y-2 py-4 first:pt-0 last:pb-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								suggestion.name,
								" · ",
								suggestion.providerName
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "Pending" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewForm, { categoryId: suggestion.id })]
				}, suggestion.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No categories are waiting for review."
			}) })]
		})
	] });
}
function Inbox({ items }) {
	const hasUnread = items.some((item) => !item.readAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "inbox",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Notifications" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [hasUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
				onAction: () => markInboxRead(),
				children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					disabled: busy,
					children: "Mark all as read"
				})
			}), items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-3 py-2",
					children: [item.requestId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "link",
						className: "h-auto min-h-0 min-w-0 flex-1 justify-start px-0 text-left",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `#request-${item.requestId}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 whitespace-normal wrap-anywhere",
								children: item.message
							})
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 wrap-anywhere",
						children: item.message
					}), !item.readAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						className: "shrink-0",
						children: "Unread"
					})]
				}, item.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Updates will appear here."
			})]
		})]
	});
}
export { Dashboard as component };
