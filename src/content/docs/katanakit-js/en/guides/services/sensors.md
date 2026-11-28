---
title: Sensors
description: 'SSR-safe access to device capabilities: camera and microphone, geolocation, motion and orientation, vibration and battery.'
group: 'Services'
order: 3210
---

# Sensors

`sensors.service.ts` is a **function module**: standalone `use*` helpers that
read the device sensors of the host environment. Every function is SSR-safe —
outside a browser it returns a neutral value (`null`, `false` or a no-op
cleanup) instead of throwing.

Three rules apply to the whole module:

1. **Availability is checked, not assumed** — every helper tests the API it
   needs (`navigator.mediaDevices`, `navigator.geolocation`, `navigator.vibrate`,
   `getBattery()`) and degrades to a safe value when it is missing.
2. **Failures resolve, never throw** — permission denials and rejected APIs
   surface as `null`/`false` (with a log), so call sites stay simple.
3. **Cleanup is returned** — the watch helpers return an unsubscribe/stop
   function; keep it and call it during teardown.

## Quick example

```ts
import { onGetFrontCamera, onGetGeolocation, onOnDeviceOrientation, onVibrate } from 'katanakit-js';

const stream = await onGetFrontCamera();
if (stream) video.srcObject = stream;

const position = await onGetGeolocation();
if (position) console.log(position.lat, position.lng);

const off = onOnDeviceOrientation((event) => {
  if (event.beta !== null) tilt.value = event.beta;
});

onVibrate([100, 50, 100]);

off?.();
```

## Camera and microphone

`onGetMediaStream(constraints?)` requests a `MediaStream` with
`navigator.mediaDevices.getUserMedia`, defaulting to `{ video: true, audio: true }`.
`onGetFrontCamera()` and `onGetBackCamera()` are shortcuts with the right
`facingMode` and no audio. `onStopMediaStream(stream)` stops every track, which
is what actually releases the camera and microphone.

```ts
import { onGetMediaStream, onStopMediaStream } from 'katanakit-js';

const stream = await onGetMediaStream({ video: true, audio: false });

if (stream) {
  video.srcObject = stream;
  recordButton.onclick = () => onStopMediaStream(stream);
}
```

**Real use case** — QR scanning and video calls: request the back camera while
the user is still deciding, so the permission prompt aligns with the action they
just took.

## Geolocation

`onGetGeolocation(options?)` resolves a one-shot position
(`{ lat, lng, accuracy }`) or `null` on failure. `onWatchGeolocation(callback,
options?)` streams positions and returns an unsubscribe function that calls
`navigator.geolocation.clearWatch` — or `null` when the API is unavailable.

```ts
import { onGetGeolocation, onWatchGeolocation } from 'katanakit-js';

const position = await onGetGeolocation({ enableHighAccuracy: true });

const stop = onWatchGeolocation((pos) => {
  marker.setPosition([pos.lat, pos.lng]);
});
```

**Real use case** — fleet dashboards and last-mile delivery: track the vehicle
while the trip is active and stop watching when it ends.

## Motion and orientation

`onRequestMotionPermission()` handles the iOS 13+ permission gate: it returns
`true` when permission is granted (or not needed), `false` otherwise.
`onOnDeviceOrientation(callback)` and `onOnDeviceMotion(callback)` listen for
`deviceorientation` and `devicemotion` events and return a cleanup function —
or `null` when the events are unsupported.

```ts
import { onOnDeviceOrientation, onRequestMotionPermission } from 'katanakit-js';

const granted = await onRequestMotionPermission();
if (!granted) return;

const off = onOnDeviceOrientation((event) => {
  gyro.textContent = `${event.alpha?.toFixed(1)}° ${event.beta?.toFixed(1)}°`;
});

// teardown
off?.();
```

**Real use case** — tilt-to-adjust UIs (levels, panorama hints, shake gestures)
that must not crash on desktop browsers without motion sensors.

## Vibration

`onVibrate(pattern)` triggers the device vibration motor and returns `true` on
success; `onStopVibration()` is `onVibrate(0)`. Both return `false` when the
API is missing (desktop browsers almost always are).

```ts
import { onVibrate } from 'katanakit-js';

onVibrate([100, 50, 250]);
```

**Real use case** — haptic confirmation: a short buzz when a two-factor code is
copied, or a pattern when a timer completes — never on desktop.

## Battery

`onGetBattery()` resolves a `BatteryManager` (`{ level, charging, ... }`) or
`null` when the API is unavailable or the read fails.

```ts
import { onGetBattery } from 'katanakit-js';

const battery = await onGetBattery();
if (battery) {
  console.log(`${Math.round(battery.level * 100)}%`, battery.charging ? 'plugged' : 'on battery');
}
```

**Real use case** — battery-aware behavior: drop to a lighter polling interval
or a low-resolution tier while on battery at a low level.

## Related

- [Viewport](/works/katanakit-js/guides/services/viewport) — window and document state.
- [Observer](/works/katanakit-js/guides/services/observer) — visibility, resize and mutation observers.
- [API Reference](https://senseikatana.com/en/docs/api/) — every export, generated from source.
