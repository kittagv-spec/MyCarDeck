# Deck 7 — Architecture & Design

## Product architecture

Deck 7 is a client-only responsive web app served by the initialized React/Vite WebDev project. It requires no account, backend, database, external APIs, GPS, or vehicle interfaces. User preferences and simulated feature state are stored on-device with `localStorage`. The Home route is `/`; all feature screens are app-level views opened from the dock or Apps drawer. A public route manifest lists the revisitable Home route. Static build/preview is handled by the existing `pnpm dev:static` command on port 3000.

## Approved visual direction

### Design movement

Instrumented automotive cockpit design: a composed, landscape-first interface that borrows the quiet precision of premium vehicle displays without pretending to be a factory head-unit integration.

### Core principles

1. **Readable in motion:** large type, high contrast, generous controls, short labels.
2. **Landscape first:** the 1024×600 canvas remains on one screen with no primary-page scroll; larger landscape panels gain space and the portrait fallback becomes a tidy vertical stack.
3. **Quiet confidence:** near-black, graphite, cool steel, and one muted jade accent; no neon or decorative clutter.
4. **Truthful simulation:** GPS, trips, radio, call, vehicle values, climate, and reverse view are clearly simulated; only the demo music is genuinely produced and played by the browser.

### Color philosophy

Near-black `#101315` and charcoal `#191e20` minimize night glare. Cool silver `#d7dfdf` carries primary text; steel gray carries metadata. A restrained muted jade `#8fae9f` marks selection and progress without competing with the large readouts. A low-saturation amber appears only for caution and status context. Day/night mode shifts surfaces and text while preserving the accent and semantic contrast.

### Layout paradigm

A status strip anchors the top. In landscape, the home workspace is a three-zone cockpit: left clock/date/trip; center featured car visual and now-playing; right guidance/next action. A single full-width five-key dock sits at the bottom. Feature views keep a compact header and focused content. On portrait phones, the status strip remains compact, home zones stack clock → now playing → guidance, and the app launcher uses two columns. On very wide panels, the central widgets spread horizontally without changing the dock row.

### Signature elements

- A refined automotive wordmark: a small seven-segment-inspired “7” monogram beside DECK / 7.
- Thin etched dividers and softly lit hairline borders rather than heavy cards.
- A panoramic photographic car feature panel with a dark gradient veil, used as the visual anchor without compromising text contrast.

### Interaction philosophy

Use large, forgiving tap targets suitable for a head-unit touchscreen. Primary screens stay immediately available from the dock. Pull-down from the status bar or tap it to reveal brightness, volume, night mode and connection toggles. Every simulated action has a clear local response; no action implies real vehicle or phone access. User choices persist locally.

### Animation

Keep motion restrained and short: soft opacity/translate transitions between views, subtle waveform movement only while the demo track plays, and a gentle progress sweep. No parallax, flashing, rapid movement or essential information conveyed only through animation. Honor `prefers-reduced-motion`.

### Typography system

Use a modern system sans stack (Inter when available, with system fallbacks). Clock, frequency, temperatures and vehicle numbers use tabular numerals and a slightly expanded rhythm. Maintain strong size contrast between primary readouts, labels and secondary metadata; avoid tiny text.

### Brand essence

A browser-first TS7 cockpit launcher for drivers who want a calm, legible home screen without claiming privileged Android or vehicle access. Personality: composed, precise, practical.

### Brand voice

Short, direct and calmly informative. Examples: “Ready when you are.” “Trip preview · simulated guidance.”

### Wordmark & logo

A minimal custom mark made in CSS: a rounded-square outline containing an angular numeral 7, paired with the stacked wordmark “DECK / 7”. It does not imitate a vehicle or OEM logo.

### Signature brand color

Muted jade `#8fae9f`.

## Feature boundaries

- Navigate: saved local destinations, simulated route steps and remaining distance; no live map or GPS lock.
- Radio: local FM dial and six Bengaluru presets; tuning/seek state is simulated and emits no tuner audio.
- Music: short in-browser synthesized demo bed with transport, progress, playlist and volume controls.
- Phone: local keypad/recents and simulated Bluetooth-call state/timer only; never places calls.
- Climate: simulated driver/passenger setpoints, fan and toggles.
- Vehicle: animated illustrative telemetry; never represents CAN data.
- Reverse: illustrative camera-style view and guidance lines only.
- Equalizer: seven saved slider values and presets; settings are illustrative and do not process audio.
- Apps/settings: clock format, units, dock order, day/night, and TS7 panel presets saved locally.
