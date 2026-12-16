---
name: address-map-picker
description: Build or fix the home-service address map picker, including its popup, OpenStreetMap tiles, pin placement, device location, and address autofill.
---

# Address map picker

## Start at the shared picker

Read [`src/address-map.tsx`](../../../src/address-map.tsx) and grep for `AddressPicker` and `MappedAddressInput` to find the form entry points. Make shared changes there so provider setup, profile editing, and customer booking behave consistently. Provider setup has separate street, area, city, and state fields; profile and booking forms use a formatted address and a postal field where applicable. Reuse the existing address formatting and postal validation. A business address PIN is separate from the provider's service coverage.

## Preserve the interaction

- **Pick on map** opens a centered, scrollable shadcn `Card` in a modal `Dialog`. Initialize Leaflet when the popup opens and clean up the map and pending lookups on close. Escape and Close dismiss only the picker and restore focus to its trigger.
- A click or tap uses Leaflet's event coordinates and drops the marker there. The viewport can pan and zoom independently of the marker. Support wheel zoom over the map and keep the zoom controls. **Place pin** uses the map center without a permanent center marker; **Clear pin** removes both the marker and its preview.
- Use OpenStreetMap tiles with visible attribution and Photon for search and reverse lookup. Preview the address near the selected pin; the nearby address returned by Photon can differ from the exact pin coordinates. A stale response must never replace the preview for a newer or cleared pin. See the [address map configuration](../../../README.md#address-map) for provider limits and overrides.
- **Use my location** requests browser geolocation only after the user clicks it. It requires permission and HTTPS or localhost. Keep search, pin placement, and manual entry available if permission or lookup fails.
- **Add address** applies the preview to the editable form and closes the popup. The form's normal Save or Continue action persists it. Dismissing the popup leaves manual edits intact.

## Verify the affected path

Use the existing browser tests in [`tests/first-request.spec.ts`](../../../tests/first-request.spec.ts) with an isolated `TEST_DATABASE_URL` and mocked tiles and geocoding. Assert that an off-center click looks up the clicked coordinates, and that clearing a pin prevents confirmation until another address is found. For popup changes, check focus restoration, confirmation versus dismissal, and that the parent provider or booking sheet stays open. For wheel changes, verify zoom in and out with the pointer over the map.

```sh
bun run typecheck
bun run test -g 'address map picks|a customer and provider book'
```
