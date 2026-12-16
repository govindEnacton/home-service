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
import { formatProviderAddress, postalCode } from "./provider-details";

// shortcut: public map and geocoder for occasional use; configure dedicated providers for higher traffic.
const tiles = import.meta.env.VITE_ADDRESS_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const geocoder = (import.meta.env.VITE_ADDRESS_GEOCODER_URL || "https://photon.komoot.io").replace(/\/+$/, "");
const text = z.string().trim().optional();
const feature = z.object({
  geometry: z.object({ coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]) }),
  properties: z.object({
    name: text, type: text, street: text, housenumber: text, locality: text, district: text,
    city: text, state: text, postcode: text, country: text,
  }),
});

function mapResult({ geometry, properties: place }: z.infer<typeof feature>) {
  const [lng, lat] = geometry.coordinates;
  const isStreet = place.type === "house" || place.type === "street";
  const address = {
    address: [place.housenumber, place.street].filter(Boolean).join(" ") || (isStreet ? place.name ?? "" : ""),
    area: (place.type === "locality" || place.type === "district" ? place.name : undefined) || place.locality || place.district || "",
    city: place.city || (place.type === "city" ? place.name ?? "" : ""),
    state: place.state || (place.type === "state" ? place.name ?? "" : ""),
    postalCode: postalCode.safeParse(place.postcode).data,
  };
  const label = [...new Set([
    place.name, address.address, address.area, address.city, address.state, address.postalCode, place.country,
  ].filter(Boolean))].join(", ");
  return { lat, lng, label, address, zoom: isStreet ? 17 : 14 };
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
      if (postalField?.current && address.postalCode) postalField.current.value = address.postalCode;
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
  const [results, setResults] = useState<MapResult[]>([]);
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
    setResults([]);
    const matches = await lookup("search", { q, limit: "5" });
    if (matches) setResults(matches);
  }

  async function placePin(point: LatLngLiteral, result?: MapResult) {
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
    const matches = await lookup("reverse", { lat: String(point.lat), lon: String(point.lng), limit: "1" });
    if (matches?.length) setSelected(matches[0]);
  }

  function clearPin() {
    locating.current = null;
    cancelLookup();
    marker.current?.remove();
    setHasPin(false);
    setSelected(undefined);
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
            value={query} onChange={event => { setQuery(event.target.value); setResults([]); setMessage(""); }}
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
      {results.length > 0 && <ul aria-label="Matching places" className="max-h-32 divide-y overflow-auto rounded-md border">
        {results.map((result, index) => <li key={index}>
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
            message || (selected ? "Check the address and add your house or flat number if needed." : "No pin selected.")}
        </p>
      </div>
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
