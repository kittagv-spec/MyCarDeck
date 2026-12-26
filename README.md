# Deck 7 — TS7 Car Home

Deck 7 is a landscape-first browser home screen for Topway TS7 Android head units. It brings the clock, trip preview, now-playing controls, simulated radio, phone, climate and vehicle panels into one large-touch interface, with a portrait layout for phone previews.

This is a web launcher opened from the head unit’s browser—not an APK or a replacement for Android’s system home. Preferences are saved in the browser on that device; no account is required. Navigation, radio tuning, phone calls, climate, vehicle readings and the reverse-camera view are demonstrations only. The app does not connect to live GPS, maps, the CAN bus, tuner hardware, steering-wheel controls, or the reverse-camera input. The demo music is synthesized by the browser.

## Run locally

```sh
pnpm install
pnpm dev:static
```

The Vite preview uses port 3000 by default. To check the TypeScript project and create the static production build:

```sh
pnpm check
pnpm build:static
```

The static build is written to `dist/public`.
