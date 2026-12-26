# Deck 7 — Product Requirements

## Purpose and platform

Build a responsive, browser-based home screen for a Topway TS7 Android head unit. It is opened in the unit's browser; it is not an APK, phone launcher replacement, Android home-screen replacement, or vehicle integration. The primary target is a short 1024×600 landscape TS7 panel, with layouts for 1280×720, 1920×720, and a usable portrait phone preview. The primary landscape Home screen must fit without scrolling. A phone portrait layout may scroll as needed.

## Visual and usability requirements

Use near-black panels, cool steel typography and one quiet accent, with large text and touch targets. Avoid neon, dense controls, and tiny phone-launcher icons. Keep the status bar visible and provide a one-row bottom dock on landscape. Portrait preview stacks clock, now-playing, and guidance, followed by a two-column app grid. Show a polished car visual on the Home screen while keeping all information legible.

## Home and global controls

- Show a live clock and date, a trip line, a now-playing card, and a simulated guidance card.
- Status indicators show time, GPS, Bluetooth, 13.8 V and outside temperature.
- A pull-down/tap-to-open control sheet provides brightness, volume, night mode and connection toggles.
- Landscape dock contains five large shortcuts: Nav, Radio, Phone, Climate and Apps.
- Apps exposes Music, Vehicle, Reverse, Equalizer and Settings as well as primary dock screens.

## Feature screens and behavior

- **Navigate:** Home, Work, Airport and Fuel saved places; start/stop a simulated trip; display turn instruction and distance. No live map or GPS lock.
- **Radio:** FM range 87.5–108.0 MHz; tuning, seek and six presets: Mirchi 98.3, City 91.1, Big 92.7, Red 93.5, Fever 104.0 and Rainbow 101.3. Radio state is simulated; no tuner chip access.
- **Music:** a short demo playlist that plays actual browser-generated sound; transport, progress scrubbing and volume controls.
- **Phone:** dial pad and recents, plus a fake Bluetooth call with timer. Cannot place a real call.
- **Climate:** driver and passenger temperatures, fan, A/C, recirculation and front/rear defrost toggles.
- **Vehicle:** speed, RPM, coolant, fuel, voltage and odometer with simulated changing values.
- **Reverse:** camera-style screen with guidance lines and a reverse banner; no real camera input.
- **Equalizer:** seven bands, fade, balance and Flat/Vocal/Bass presets. Presentation-only settings.
- **Apps & Settings:** all screens; 12/24-hour clock, km/miles, dock editing, day/night appearance and TS7 size presets.

## Persistence

Persist all user-controlled settings and relevant demo state on that device using browser-local storage. No account is needed; no preferences are sent to a server.

## Explicit exclusions and truthful labeling

No TS7 CAN bus, actual tuner chip, steering-wheel key, real reverse-camera input, live map, GPS fix, real phone call, or climate/vehicle control. All those displays and interactions are simulated. Do not suggest these integrations are available or active.
