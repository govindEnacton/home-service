import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { useNavigate } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, saveProfile } from "./router-BWKJnLOW.mjs";
import { Field, FieldGroup, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
import { array, number, object, string, tuple, unknown } from "../_libs/zod.mjs";
import { authClient } from "./auth-client-TDbiSA7r.mjs";
import { authRoutes } from "./auth-BJwOL7LG.mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { formatProviderAddress, postalCode } from "./provider-details-BS4_tQES.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
import { ActionForm, formValue } from "./request-list-B5_rMQlr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dashboard-common-CIf4vumU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var marker_icon_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAApCAYAAADAk4LOAAAFgUlEQVR4Aa1XA5BjWRTN2oW17d3YaZtr2962HUzbDNpjszW24mRt28p47v7zq/bXZtrp/lWnXr337j3nPCe85NcypgSFdugCpW5YoDAMRaIMqRi6aKq5E3YqDQO3qAwjVWrD8Ncq/RBpykd8oZUb/kaJutow8r1aP9II0WmLKLIsJyv1w/kqw9Ch2MYdB++12Onxee/QMwvf4/Dk/Lfp/i4nxTXtOoQ4pW5Aj7wpici1A9erdAN2OH64x8OSP9j3Ft3b7aWkTg/Fm91siTra0f9on5sQr9INejH6CUUUpavjFNq1B+Oadhxmnfa8RfEmN8VNAsQhPqF55xHkMzz3jSmChWU6f7/XZKNH+9+hBLOHYozuKQPxyMPUKkrX/K0uWnfFaJGS1QPRtZsOPtr3NsW0uyh6NNCOkU3Yz+bXbT3I8G3xE5EXLXtCXbbqwCO9zPQYPRTZ5vIDXD7U+w7rFDEoUUf7ibHIR4y6bLVPXrz8JVZEql13trxwue/uDivd3fkWRbS6/IA2bID4uk0UpF1N8qLlbBlXs4Ee7HLTfV1j54APvODnSfOWBqtKVvjgLKzF5YdEk5ewRkGlK0i33Eofffc7HT56jD7/6U+qH3Cx7SBLNntH5YIPvODnyfIXZYRVDPqgHtLs5ABHD3YzLuespb7t79FY34DjMwrVrcTuwlT55YMPvOBnRrJ4VXTdNnYug5ucHLBjEpt30701A3Ts+HEa73u6dT3FNWwflY86eMHPk+Yu+i6pzUpRrW7SNDg5JHR4KapmM5Wv2E8Tfcb1HoqqHMHU+uWDD7zg54mz5/2BSnizi9T1Dg4QQXLToGNCkb6tb1NU+QAlGr1++eADrzhn/u8Q2YZhQVlZ5+CAOtqfbhmaUCS1ezNFVm2imDbPmPng5wmz+gwh+oHDce0eUtQ6OGDIyR0uUhUsoO3vfDmmgOezH0mZN59x7MBi++WDL1g/eEiU3avlidO671bkLfwbw5XV2P8Pzo0ydy4t2/0eu33xYSOMOD8hTf4CrBtGMSoXfPLchX+J0ruSePw3LZeK0juPJbYzrhkH0io7B3k164hiGvawhOKMLkrQLyVpZg8rHFW7E2uHOL888IBPlNZ1FPzstSJM694fWr6RwpvcJK60+0HCILTBzZLFNdtAzJaohze60T8qBzyh5ZuOg5e7uwQppofEmf2++DYvmySqGBuKaicF1blQjhuHdvCIMvp8whTTfZzI7RldpwtSzL+F1+wkdZ2TBOW2gIF88PBTzD/gpeREAMEbxnJcaJHNHrpzji0gQCS6hdkEeYt9DF/2qPcEC8RM28Hwmr3sdNyht00byAut2k3gufWNtgtOEOFGUwcXWNDbdNbpgBGxEvKkOQsxivJx33iow0Vw5S6SVTrpVq11ysA2Rp7gTfPfktc6zhtXBBC+adRLshf6sG2RfHPZ5EAc4sVZ83yCN00Fk/4kggu40ZTvIEm5g24qtU4KjBrx/BTTH8ifVASAG7gKrnWxJDcU7x8X6Ecczhm3o6YicvsLXWfh3Ch1W0k8x0nXF+0fFxgt4phz8QvypiwCCFKMqXCnqXExjq10beH+UUA7+nG6mdG/Pu0f3LgFcGrl2s0kNNjpmoJ9o4B29CMO8dMT4Q5ox8uitF6fqsrJOr8qnwNbRzv6hSnG5wP+64C7h9lp30hKNtKdWjtdkbuPA19nJ7Tz3zR/ibgARbhb4AlhavcBebmTHcFl2fvYEnW0ox9xMxKBS8btJ+KiEbq9zA4RthQXDhPa0T9TEe69gWupwc6uBUphquXgf+/FrIjweHQS4/pduMe5ERUMHUd9xv8ZR98CxkS4F2n3EUrUZ10EYNw7BWm9x1GiPssi3GgiGRDKWRYZfXlON+dfNbM+GgIwYdwAAAAASUVORK5CYII=";
var marker_icon_2x_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAABSCAMAAAAhFXfZAAAC91BMVEVMaXEzeak2f7I4g7g3g7cua5gzeKg8hJo3grY4g7c3grU0gLI2frE0daAubJc2gbQwd6QzeKk2gLMtd5sxdKIua5g1frA2f7IydaM0e6w2fq41fK01eqo3grgubJgta5cxdKI1f7AydaQydaMxc6EubJgvbJkwcZ4ubZkwcJwubZgubJcydqUydKIxapgubJctbJcubZcubJcvbJYubJcvbZkubJctbJctbZcubJg2f7AubJcrbZcubJcubJcua5g3grY0fq8ubJcubJdEkdEwhsw6i88vhswuhcsuhMtBjMgthMsrg8srgss6is8qgcs8i9A9iMYtg8spgcoogMo7hcMngMonf8olfso4gr8kfck5iM8jfMk4iM8he8k1fro7itAgesk2hs8eecgzfLcofssdeMg0hc4cd8g2hcsxeLQbdsgZdcgxeLImfcszhM0vda4xgckzhM4xg84wf8Yxgs4udKsvfcQucqhUndROmdM1fK0wcZ8vb5w0eqpQm9MzeKhXoNVcpdYydKNWn9VZotVKltJFjsIwcJ1Rms9OlslLmtH///8+kc9epdYzd6dbo9VHkMM2f7FHmNBClM8ydqVcpNY9hro3gLM9hLczealQmcw3fa46f7A8gLMxc6I3eagyc6FIldJMl9JSnNRSntNNl9JPnNJFi75UnM9ZodVKksg8kM45jc09e6ZHltFBk883gbRBh7pDk9EwcaBzn784g7dKkcY2i81Om9M7j85Llc81is09g7Q4grY/j9A0eqxKmdFFltBEjcXf6fFImdBCiLxJl9FGlNFBi78yiMxVndEvbpo6js74+vx+psPP3+o/ks5HkcpGmNCjwdZCkNDM3ehYoNJEls+lxNkxh8xHks0+jdC1zd5Lg6r+/v/H2ufz9/o3jM3t8/edvdM/k89Th61OiLBSjbZklbaTt9BfptdjmL1AicBHj8hGk9FAgK1dkLNTjLRekrdClc/k7fM0icy0y9tgp9c4jc2NtM9Dlc8zicxeXZn3AAAAQ3RSTlMAHDdTb4yPA+LtnEQmC4L2EmHqB7XA0d0sr478x4/Yd5i1zOfyPkf1sLVq4Nh3FvjxopQ2/STNuFzUwFIwxKaejILpIBEV9wAABhVJREFUeF6s1NdyFEcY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";
var tiles = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
var geocoder = "https://photon.komoot.io".replace(/\/+$/, "");
var text = string().trim().optional();
var feature = object({
	geometry: object({ coordinates: tuple([number().min(-180).max(180), number().min(-90).max(90)]) }),
	properties: object({
		name: text,
		type: text,
		street: text,
		housenumber: text,
		locality: text,
		district: text,
		city: text,
		state: text,
		postcode: text,
		country: text
	})
});
function mapResult({ geometry, properties: place }) {
	const [lng, lat] = geometry.coordinates;
	const isStreet = place.type === "house" || place.type === "street";
	const address = {
		address: [place.housenumber, place.street].filter(Boolean).join(" ") || (isStreet ? place.name ?? "" : ""),
		area: (place.type === "locality" || place.type === "district" ? place.name : void 0) || place.locality || place.district || "",
		city: place.city || (place.type === "city" ? place.name ?? "" : ""),
		state: place.state || (place.type === "state" ? place.name ?? "" : ""),
		postalCode: postalCode.safeParse(place.postcode).data
	};
	return {
		lat,
		lng,
		label: [...new Set([
			place.name,
			address.address,
			address.area,
			address.city,
			address.state,
			address.postalCode,
			place.country
		].filter(Boolean))].join(", "),
		address,
		zoom: isStreet ? 17 : 14
	};
}
function MappedAddressInput({ id, label, defaultValue, postalField, disabled }) {
	const field = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
			htmlFor: id,
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			ref: field,
			id,
			name: "address",
			defaultValue: defaultValue ?? "",
			autoComplete: "street-address",
			maxLength: 400,
			required: true
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddressPicker, {
			disabled,
			onSelect: (address) => {
				if (field.current) field.current.value = formatProviderAddress(address).slice(0, 400);
				if (postalField?.current && address.postalCode) postalField.current.value = address.postalCode;
			}
		})
	] });
}
function AddressPicker({ onSelect, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			className: "self-start",
			disabled,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.MapPin, { "aria-hidden": "true" }), "Pick on map"]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-60 bg-black/35 supports-backdrop-filter:backdrop-blur-xs" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			size: "sm",
			className: "fixed top-1/2 left-1/2 z-60 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 shadow-xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddressMap, { onSelect })
		})
	})] })] });
}
function AddressMap({ onSelect }) {
	const id = (0, import_react.useId)();
	const container = (0, import_react.useRef)(null);
	const map = (0, import_react.useRef)(null);
	const marker = (0, import_react.useRef)(null);
	const pending = (0, import_react.useRef)(null);
	const locating = (0, import_react.useRef)(null);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [mapError, setMapError] = (0, import_react.useState)(false);
	const [hasPin, setHasPin] = (0, import_react.useState)(false);
	const [selected, setSelected] = (0, import_react.useState)();
	const [query, setQuery] = (0, import_react.useState)("");
	const [results, setResults] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)();
	const [message, setMessage] = (0, import_react.useState)("");
	const onMapClick = (0, import_react.useEffectEvent)((point) => {
		placePin(point);
	});
	(0, import_react.useEffect)(() => {
		let closed = false;
		import("../_libs/leaflet.mjs").then((m) => /* @__PURE__ */ __toESM(m.default)).then(({ map: createMap, tileLayer, marker: createMarker, icon }) => {
			if (closed || !container.current) return;
			const instance = createMap(container.current).setView([22, 79], 5);
			map.current = instance;
			instance.attributionControl.setPrefix(false);
			tileLayer(tiles, {
				maxZoom: 19,
				attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
			}).addTo(instance);
			marker.current = createMarker(instance.getCenter(), {
				icon: icon({
					iconUrl: marker_icon_default,
					iconRetinaUrl: marker_icon_2x_default,
					iconSize: [25, 41],
					iconAnchor: [12, 41]
				}),
				interactive: false,
				keyboard: false,
				alt: "Selected location"
			});
			instance.on("click", (event) => onMapClick(event.latlng.wrap()));
			setReady(true);
		}).catch(() => {
			if (!closed) setMapError(true);
		});
		return () => {
			closed = true;
			map.current?.remove();
			map.current = null;
			marker.current = null;
			pending.current?.abort();
			pending.current = null;
			locating.current = null;
		};
	}, []);
	function cancelLookup() {
		pending.current?.abort();
		pending.current = null;
		setBusy(void 0);
	}
	async function lookup(mode, params) {
		pending.current?.abort();
		const controller = new AbortController();
		pending.current = controller;
		setBusy(mode);
		setMessage("");
		const timeout = window.setTimeout(() => controller.abort(), 1e4);
		try {
			const response = await fetch(`${geocoder}/${mode === "search" ? "api" : "reverse"}/?${new URLSearchParams(params)}`, { signal: controller.signal });
			if (!response.ok) throw new Error("Address lookup failed");
			const { features } = object({ features: array(unknown()) }).parse(await response.json());
			if (pending.current !== controller) return;
			const matches = features.flatMap((item) => {
				const parsed = feature.safeParse(item);
				if (!parsed.success) return [];
				const result = mapResult(parsed.data);
				return formatProviderAddress(result.address) ? [result] : [];
			});
			if (!matches.length) setMessage("No address found. Try another location or enter it manually.");
			return matches;
		} catch {
			if (pending.current === controller) setMessage("Address lookup is unavailable. Try again or enter it manually.");
		} finally {
			window.clearTimeout(timeout);
			if (pending.current === controller) {
				pending.current = null;
				setBusy(void 0);
			}
		}
	}
	async function search() {
		const q = query.trim();
		if (!ready || q.length < 3 || busy) return;
		setResults([]);
		const matches = await lookup("search", {
			q,
			limit: "5"
		});
		if (matches) setResults(matches);
	}
	async function placePin(point, result) {
		if (!map.current || !marker.current) return;
		locating.current = null;
		marker.current.setLatLng(point).addTo(map.current);
		setHasPin(true);
		setSelected(result);
		setResults([]);
		setMessage("");
		if (result) {
			cancelLookup();
			return;
		}
		const matches = await lookup("reverse", {
			lat: String(point.lat),
			lon: String(point.lng),
			limit: "1"
		});
		if (matches?.length) setSelected(matches[0]);
	}
	function clearPin() {
		locating.current = null;
		cancelLookup();
		marker.current?.remove();
		setHasPin(false);
		setSelected(void 0);
		setMessage("");
	}
	function useMyLocation() {
		if (!window.isSecureContext || !navigator.geolocation) {
			setMessage("Device location needs a supported browser on HTTPS or localhost. You can still place a pin.");
			return;
		}
		cancelLookup();
		const request = Symbol();
		locating.current = request;
		setBusy("locate");
		setMessage("");
		navigator.geolocation.getCurrentPosition(({ coords }) => {
			if (locating.current !== request || !map.current) return;
			const point = {
				lat: coords.latitude,
				lng: coords.longitude
			};
			map.current.setView(point, 17, { animate: false });
			placePin(point);
		}, (error) => {
			if (locating.current !== request) return;
			locating.current = null;
			setBusy(void 0);
			setMessage(error.code === error.PERMISSION_DENIED ? "Location access was denied. Allow location access in your browser or place a pin." : "Couldn't get your device location. Try again or place a pin.");
		}, {
			enableHighAccuracy: true,
			timeout: 1e4
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "shrink-0 pr-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Choose an address on the map" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						id: `${id}-hint`,
						children: "Click or tap to drop a pin. Scroll over the map to zoom, or pan with the arrow keys and choose Place pin to use the map center."
					}) })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						size: "icon-sm",
						className: "absolute top-3 right-3",
						"aria-label": "Close map",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.X, { "aria-hidden": "true" })
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "min-h-0 min-w-0 space-y-3 overflow-y-auto overscroll-contain",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
					htmlFor: `${id}-search`,
					children: "Search for a place"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `${id}-search`,
						type: "search",
						placeholder: "Area, city, or landmark",
						maxLength: 160,
						value: query,
						onChange: (event) => {
							setQuery(event.target.value);
							setResults([]);
							setMessage("");
						},
						disabled: !ready,
						readOnly: Boolean(busy),
						onKeyDown: (event) => {
							if (event.key !== "Enter") return;
							event.preventDefault();
							if (!event.nativeEvent.isComposing) search();
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						disabled: !ready || Boolean(busy) || query.trim().length < 3,
						onClick: search,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Search, { "aria-hidden": "true" }), "Search"]
					})]
				})] }),
				results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					"aria-label": "Matching places",
					className: "max-h-32 divide-y overflow-auto rounded-md border",
					children: results.map((result, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "h-auto min-h-8 w-full justify-start text-left wrap-anywhere whitespace-normal",
						disabled: Boolean(busy),
						onClick: () => {
							const instance = map.current;
							if (!instance) return;
							const point = {
								lat: result.lat,
								lng: result.lng
							};
							instance.setView(point, result.zoom, { animate: false });
							setQuery(result.label);
							placePin(point, result);
							container.current?.focus({ preventScroll: true });
						},
						children: result.label
					}) }, index))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative isolate overflow-hidden rounded-md border bg-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: container,
						role: "region",
						"aria-label": "Address map",
						"aria-describedby": `${id}-hint`,
						className: "h-48 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:h-56"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							disabled: !ready || busy === "locate",
							onClick: useMyLocation,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.LocateFixed, { "aria-hidden": "true" }), "Use my location"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							disabled: !ready,
							onClick: () => {
								const center = map.current?.getCenter().wrap();
								if (center) placePin(center);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.MapPin, { "aria-hidden": "true" }), "Place pin"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							disabled: !hasPin,
							onClick: clearPin,
							children: "Clear pin"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "space-y-1 text-sm wrap-anywhere",
					children: [selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: "Address near pin: "
					}), selected.label] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: mapError ? "The map could not load. Enter your address manually." : !ready ? "Loading map…" : busy === "locate" ? "Finding your device location…" : busy === "search" ? "Searching…" : busy === "reverse" ? "Looking up the address near the pin…" : message || (selected ? "Check the address and add your house or flat number if needed." : "No pin selected.")
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardFooter, {
			className: "shrink-0 justify-end",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					disabled: !selected || Boolean(busy),
					onClick: () => {
						if (selected) onSelect(selected.address);
					},
					children: "Add address"
				})
			})
		})
	] });
}
function useWorkspaceUpdates() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const stream = new EventSource("/api/updates");
		const refresh = () => void router.invalidate();
		stream.addEventListener("workspace", refresh);
		return () => stream.close();
	}, [router]);
}
function useDashboardActions(role) {
	useWorkspaceUpdates();
	const navigate = useNavigate();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const [signOutError, setSignOutError] = (0, import_react.useState)(false);
	return {
		signOut: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			disabled: signingOut,
			onClick: async () => {
				setSigningOut(true);
				setSignOutError(false);
				try {
					if ((await authClient.signOut()).error) throw new Error();
					await navigate({ to: authRoutes[role].login });
				} catch {
					setSignOutError(true);
				} finally {
					setSigningOut(false);
				}
			},
			children: signingOut ? "Signing out…" : "Sign out"
		}),
		signOutError
	};
}
function ProfileForm({ address, phone, name, defaultPostalCode }) {
	const postalField = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id: "profile",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Customer profile" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Manage the contact details and default address used when booking a service." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			success: "Profile saved.",
			onAction: (form) => saveProfile({ data: {
				address: formValue(form, "address"),
				phone: formValue(form, "phone"),
				name: formValue(form, "name"),
				postalCode: formValue(form, "defaultPostalCode").trim() || null
			} }),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
					htmlFor: "profile-name",
					children: "Full name"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "profile-name",
					name: "name",
					defaultValue: name,
					autoComplete: "name",
					maxLength: 100,
					required: true
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MappedAddressInput, {
					id: "profile-address",
					label: "Profile address",
					defaultValue: address,
					postalField,
					disabled: busy
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
						htmlFor: "phone",
						children: "Phone number"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "phone",
						name: "phone",
						defaultValue: phone ?? "",
						type: "tel",
						autoComplete: "tel",
						maxLength: 24,
						required: true
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
						htmlFor: "default-postal-code",
						children: "Default postal code"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						ref: postalField,
						id: "default-postal-code",
						name: "defaultPostalCode",
						defaultValue: defaultPostalCode ?? "",
						autoComplete: "postal-code",
						maxLength: 12
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					children: "Save profile"
				}) })
			] })
		}) })]
	});
}
export { AddressPicker, MappedAddressInput, ProfileForm, useDashboardActions, useWorkspaceUpdates };
