import { useEffect, useEffectEvent, useId, useRef, useState, type RefObject } from "react";
import { LocateFixed, MapPin, Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { LatLngLiteral, Map as LeafletMap, Marker } from "leaflet";
import { z } from "zod";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatProviderAddress, postalCode } from "./provider-details";

// shortcut: public map and geocoder for occasional use; configure dedicated providers for higher traffic.
const tiles = import.meta.env.VITE_ADDRESS_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const geocoder = (import.meta.env.VITE_ADDRESS_GEOCODER_URL || "https://photon.komoot.io").replace(/\/+$/, "");
const text = z.string().trim().nullish();
const feature = z.object({
  geometry: z.object({ coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]) }),
  properties: z.object({
    name: text, type: text, street: text, housenumber: text, locality: text, district: text,
    city: text, state: text, postcode: text, country: text, countrycode: text, osm_key: text,
  }),
});

function mapResult({ geometry, properties: place }: z.infer<typeof feature>) {
  const [lng, lat] = geometry.coordinates;
  const street = place.street || (place.type === "street" ? place.name : undefined);
  const city = place.city || (place.type === "city" ? place.name : undefined) || "";
  const area = place.locality || place.district ||
    ((place.type === "locality" || place.type === "district") && (!place.osm_key || place.osm_key === "place") ? place.name : undefined) || "";
  const postcode = postalCode.safeParse(place.postcode).data;
  const address = {
    address: [place.housenumber, street].filter(Boolean).join(" ") || (place.osm_key === "building" ? place.name ?? "" : ""),
    area: area.toLowerCase() === city.toLowerCase() ? "" : area,
    city,
    state: place.state || (place.type === "state" ? place.name ?? "" : ""),
    postalCode: place.countrycode === "IN" && !/^[1-9]\d{5}$/.test(postcode ?? "") ? undefined : postcode,
  };
  const label = [...new Set([
    place.name, address.address, address.area, address.city, address.state, address.postalCode, place.country,
  ].filter(Boolean))].join(", ");
  const precision = street && place.housenumber ? 3 : place.type === "street" && street ? 2 : street ? 1 : 0;
  return { lat, lng, label, address, precision, zoom: street ? 17 : 14 };
}

type MapResult = ReturnType<typeof mapResult>;
type PickAddress = (address: MapResult["address"]) => void;

export function MappedAddressInput({ id, label, defaultValue, postalField, disabled }: {
  id: string;
  label: string;
  defaultValue?: string | null;
  postalField?: RefObject<HTMLInputElement | null>;
  disabled: boolean;
}) {
  const field = useRef<HTMLInputElement>(null);
  return <Field>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    <Input ref={field} id={id} name="address" defaultValue={defaultValue ?? ""} autoComplete="street-address" maxLength={400} required />
    <AddressPicker disabled={disabled} onSelect={address => {
      if (field.current) field.current.value = formatProviderAddress(address).slice(0, 400);
      if (postalField?.current) postalField.current.value = address.postalCode ?? "";
    }} />
  </Field>;
}

export function AddressPicker({ onSelect, disabled }: { onSelect: PickAddress; disabled: boolean }) {
  return <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button type="button" variant="outline" size="sm" className="self-start" disabled={disabled}>
        <MapPin aria-hidden="true" />Pick on map
      </Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-60 bg-black/35 supports-backdrop-filter:backdrop-blur-xs" />
      <Dialog.Content asChild>
        <Card size="sm" className="fixed top-1/2 left-1/2 z-60 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 shadow-xl">
          <AddressMap onSelect={onSelect} />
        </Card>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function AddressMap({ onSelect }: { onSelect: PickAddress }) {
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap>(null);
  const marker = useRef<Marker>(null);
  const pending = useRef<AbortController>(null);
  const locating = useRef<symbol | null>(null);
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [selected, setSelected] = useState<MapResult>();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ mode: "search" | "reverse"; addresses: MapResult[] }>();
  const [busy, setBusy] = useState<"search" | "reverse" | "locate">();
  const [message, setMessage] = useState("");
  const onMapClick = useEffectEvent((point: LatLngLiteral) => { void placePin(point); });

  useEffect(() => {
    let closed = false;
    void import("leaflet").then(({ map: createMap, tileLayer, marker: createMarker, icon }) => {
      if (closed || !container.current) return;
      const instance = createMap(container.current).setView([22, 79], 5);
      map.current = instance;
      instance.attributionControl.setPrefix(false);
      tileLayer(tiles, {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance);
      marker.current = createMarker(instance.getCenter(), {
        icon: icon({ iconUrl: markerIcon, iconRetinaUrl: markerIconRetina, iconSize: [25, 41], iconAnchor: [12, 41] }),
        interactive: false,
        keyboard: false,
        alt: "Selected location",
      });
      instance.on("click", event => onMapClick(event.latlng.wrap()));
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
    setBusy(undefined);
  }

  async function lookup(mode: "search" | "reverse", params: Record<string, string>) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(mode);
    setMessage("");
    const timeout = window.setTimeout(() => controller.abort(), 10_000);
    try {
      const endpoint = mode === "search" ? "api" : "reverse";
      const response = await fetch(`${geocoder}/${endpoint}/?${new URLSearchParams(params)}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Address lookup failed");
      const { features } = z.object({ features: z.array(z.unknown()) }).parse(await response.json());
      if (pending.current !== controller) return;
      const matches = features.flatMap(item => {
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
        setBusy(undefined);
      }
    }
  }

  async function search() {
    const q = query.trim();
    if (!ready || q.length < 3 || busy) return;
    setResults(undefined);
    const zoom = map.current?.getZoom() ?? 0;
    const center = zoom >= 12 ? map.current?.getCenter().wrap() : undefined;
    const params: Record<string, string> = { q, limit: "5" };
    if (center) Object.assign(params, { lat: String(center.lat), lon: String(center.lng), zoom: String(zoom) });
    const matches = await lookup("search", params);
    if (matches?.length) setResults({ mode: "search", addresses: matches });
  }

  async function placePin(point: LatLngLiteral, result?: MapResult) {
    if (!map.current || !marker.current) return;
    locating.current = null;
    marker.current.setLatLng(point).addTo(map.current);
    setHasPin(true);
    setSelected(result);
    setResults(undefined);
    setMessage("");
    if (result) {
      cancelLookup();
      return;
    }
    const matches = await lookup("reverse", { lat: String(point.lat), lon: String(point.lng), radius: "0.5", limit: "5" });
    if (!matches?.length) return;
    const addresses = matches.sort((a, b) => b.precision - a.precision);
    setSelected(addresses[0]);
    if (addresses.length > 1) setResults({ mode: "reverse", addresses });
  }

  function clearPin() {
    locating.current = null;
    cancelLookup();
    marker.current?.remove();
    setHasPin(false);
    setSelected(undefined);
    setResults(undefined);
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
      const point = { lat: coords.latitude, lng: coords.longitude };
      map.current.setView(point, 17, { animate: false });
      void placePin(point);
    }, error => {
      if (locating.current !== request) return;
      locating.current = null;
      setBusy(undefined);
      setMessage(error.code === error.PERMISSION_DENIED
        ? "Location access was denied. Allow location access in your browser or place a pin."
        : "Couldn't get your device location. Try again or place a pin.");
    }, { enableHighAccuracy: true, timeout: 10_000 });
  }

  return <>
    <CardHeader className="shrink-0 pr-12">
      <Dialog.Title asChild><CardTitle>Choose an address on the map</CardTitle></Dialog.Title>
      <Dialog.Description asChild>
        <CardDescription><span id={`${id}-hint`}>Click or tap to drop a pin. Scroll over the map to zoom, or pan with the arrow keys and choose Place pin to use the map center.</span></CardDescription>
      </Dialog.Description>
      <Dialog.Close asChild>
        <Button type="button" variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Close map">
          <X aria-hidden="true" />
        </Button>
      </Dialog.Close>
    </CardHeader>
    <CardContent className="min-h-0 min-w-0 space-y-3 overflow-y-auto overscroll-contain">
      <Field>
        <FieldLabel htmlFor={`${id}-search`}>Search for a place</FieldLabel>
        <div className="flex gap-2">
          <Input id={`${id}-search`} type="search" placeholder="Area, city, or landmark" maxLength={160}
            value={query} onChange={event => { setQuery(event.target.value); setResults(undefined); setMessage(""); }}
            disabled={!ready} readOnly={Boolean(busy)} onKeyDown={event => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              if (!event.nativeEvent.isComposing) void search();
            }} />
          <Button type="button" variant="outline" disabled={!ready || Boolean(busy) || query.trim().length < 3} onClick={search}>
            <Search aria-hidden="true" />Search
          </Button>
        </div>
      </Field>
      {results?.mode === "search" && <ul aria-label="Matching places" className="max-h-32 divide-y overflow-auto rounded-md border">
        {results.addresses.map((result, index) => <li key={index}>
          <Button type="button" variant="ghost" className="h-auto min-h-8 w-full justify-start text-left wrap-anywhere whitespace-normal"
            disabled={Boolean(busy)} onClick={() => {
              const instance = map.current;
              if (!instance) return;
              const point = { lat: result.lat, lng: result.lng };
              instance.setView(point, result.zoom, { animate: false });
              setQuery(result.label);
              void placePin(point, result);
              container.current?.focus({ preventScroll: true });
            }}>{result.label}</Button>
        </li>)}
      </ul>}
      <div className="relative isolate overflow-hidden rounded-md border bg-muted">
        <div ref={container} role="region" aria-label="Address map" aria-describedby={`${id}-hint`}
          className="h-48 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:h-56" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" disabled={!ready || busy === "locate"} onClick={useMyLocation}>
          <LocateFixed aria-hidden="true" />Use my location
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={!ready} onClick={() => {
          const center = map.current?.getCenter().wrap();
          if (center) void placePin(center);
        }}><MapPin aria-hidden="true" />Place pin</Button>
        <Button type="button" size="sm" variant="ghost" disabled={!hasPin} onClick={clearPin}>Clear pin</Button>
      </div>
      <div role="status" className="space-y-1 text-sm wrap-anywhere">
        {selected && <p><span className="font-medium">Address near pin: </span>{selected.label}</p>}
        <p className="text-muted-foreground">
          {mapError ? "The map could not load. Enter your address manually." : !ready ? "Loading map…" :
            busy === "locate" ? "Finding your device location…" : busy === "search" ? "Searching…" :
            busy === "reverse" ? "Looking up the address near the pin…" :
            message || (selected ? "Check the address and PIN. Fill in any missing details after adding it." : "No pin selected.")}
        </p>
      </div>
      {results?.mode === "reverse" && <Field>
        <FieldLabel htmlFor={`${id}-nearby`}>Addresses near the pin</FieldLabel>
        <NativeSelect id={`${id}-nearby`} className="w-full [&>select]:h-10" value={results.addresses.findIndex(address => address === selected)}
          onChange={event => setSelected(results.addresses[Number(event.target.value)])}>
          {results.addresses.map((result, index) => <NativeSelectOption key={index} value={index}>{result.label}</NativeSelectOption>)}
        </NativeSelect>
      </Field>}
    </CardContent>
    <CardFooter className="shrink-0 justify-end">
      <Dialog.Close asChild>
        <Button type="button" size="sm" disabled={!selected || Boolean(busy)} onClick={() => {
          if (selected) onSelect(selected.address);
        }}>Add address</Button>
      </Dialog.Close>
    </CardFooter>
  </>;
}
