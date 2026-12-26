import {
  Activity, AirVent, ArrowDown, BatteryCharging, Bluetooth, CarFront, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleDot, Clock3, Disc3, Fan, Fuel,
  Gauge, House, MapPinned, Menu, Minus, Moon, Music2, Navigation, Pause, Phone,
  PhoneCall, Play, Plus, Power, Radio, RotateCw, Settings2, SkipBack, SkipForward,
  SlidersHorizontal, Snowflake, Speaker, Sun, Thermometer, Volume2, Waves, Wifi,
  X, Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const HERO = "/manus-storage/public/async-images/nxuzwmo2zITf8SEPD2TbSD/image-1.webp";
type View = "home" | "navigate" | "radio" | "music" | "phone" | "climate" | "vehicle" | "reverse" | "equalizer" | "apps" | "settings";
type Settings = { clock24: boolean; miles: boolean; night: boolean; preset: string; brightness: number; volume: number; connections: { gps: boolean; bluetooth: boolean; wifi: boolean }; dock: string[] };
const defaults: Settings = { clock24: false, miles: false, night: true, preset: "1024 × 600", brightness: 82, volume: 54, connections: { gps: true, bluetooth: true, wifi: false }, dock: ["navigate", "radio", "phone", "climate", "apps"] };
const places = ["Home", "Work", "Airport", "Fuel"];
const stations = [
  { name: "Mirchi", frequency: 98.3 }, { name: "City", frequency: 91.1 },
  { name: "Big", frequency: 92.7 }, { name: "Red", frequency: 93.5 },
  { name: "Fever", frequency: 104.0 }, { name: "Rainbow", frequency: 101.3 },
];
const tracks = [
  { title: "Night drive", artist: "Deck 7 demo", bpm: 82, notes: [220, 261.63, 329.63, 293.66, 261.63, 196, 220, 329.63] },
  { title: "Coastal line", artist: "Deck 7 demo", bpm: 92, notes: [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220] },
  { title: "Afterglow", artist: "Deck 7 demo", bpm: 76, notes: [174.61, 220, 261.63, 349.23, 293.66, 261.63, 220, 196] },
];
const appViews: { id: View; label: string; sub: string; icon: typeof Navigation }[] = [
  { id: "navigate", label: "Navigate", sub: "Saved places & trips", icon: Navigation },
  { id: "radio", label: "Radio", sub: "FM tuner · simulated", icon: Radio },
  { id: "music", label: "Music", sub: "Demo playlist", icon: Music2 },
  { id: "phone", label: "Phone", sub: "Bluetooth preview", icon: Phone },
  { id: "climate", label: "Climate", sub: "Cabin controls", icon: AirVent },
  { id: "vehicle", label: "Vehicle", sub: "Simulated cluster", icon: Gauge },
  { id: "reverse", label: "Reverse", sub: "Camera preview", icon: CarFront },
  { id: "equalizer", label: "Equalizer", sub: "Audio profile", icon: SlidersHorizontal },
  { id: "settings", label: "Settings", sub: "Personalize Deck 7", icon: Settings2 },
];
const dockLabel: Record<string, string> = { navigate: "Nav", radio: "Radio", phone: "Phone", climate: "Climate", apps: "Apps" };
const dockIcon: Record<string, typeof Navigation> = { navigate: Navigation, radio: Radio, phone: Phone, climate: AirVent, apps: Menu };

function useStored<T,>(key: string, fallback: T): [T, (value: T | ((current: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved) as unknown;
      if (Array.isArray(fallback)) return (Array.isArray(parsed) ? parsed : fallback) as T;
      return fallback && typeof fallback === "object" && parsed && typeof parsed === "object"
        ? { ...fallback as object, ...parsed as object } as T
        : parsed as T;
    }
    catch { return fallback; }
  });
  const set = useCallback((next: T | ((current: T) => T)) => setValue(current => typeof next === "function" ? (next as (current: T) => T)(current) : next), []);
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ } }, [key, value]);
  return [value, set];
}
function timeText(date: Date, clock24: boolean) { return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: !clock24 }); }
function cx(...values: Array<string | false | undefined>) { return values.filter(Boolean).join(" "); }
function IconButton({ label, onClick, children, className = "" }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return <button className={`icon-button ${className}`} aria-label={label} onClick={onClick}>{children}</button>;
}

export default function Home() {
  const [settings, setSettings] = useStored<Settings>("deck7-settings", defaults);
  const [view, setView] = useState<View>(() => {
    const requested = new URLSearchParams(location.search).get("screen");
    return (appViews.some(item => item.id === requested) || requested === "home") ? requested as View : "home";
  });
  const [now, setNow] = useState(new Date());
  const [quickOpen, setQuickOpen] = useState(false);
  const [tripActive, setTripActive] = useStored("deck7-trip-active", false);
  const [tripPlace, setTripPlace] = useStored("deck7-trip-place", "Airport");
  const [tripMiles, setTripMiles] = useStored("deck7-trip-distance", 12.4);
  const [frequency, setFrequency] = useStored("deck7-frequency", 98.3);
  const [selectedStation, setSelectedStation] = useStored("deck7-station", "Mirchi");
  const [trackIndex, setTrackIndex] = useStored("deck7-track", 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useStored("deck7-music-volume", 62);
  const [progress, setProgress] = useState(0);
  const [driverTemp, setDriverTemp] = useStored("deck7-driver-temp", 22);
  const [passengerTemp, setPassengerTemp] = useStored("deck7-passenger-temp", 22);
  const [fan, setFan] = useStored("deck7-fan", 3);
  const [climate, setClimate] = useStored("deck7-climate", { ac: true, recirculate: false, front: false, rear: false });
  const [eq, setEq] = useStored("deck7-eq", [2, 1, 0, -1, 1, 2, 1]);
  const [eqLabel, setEqLabel] = useStored("deck7-eq-label", "Vocal");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [callActive, setCallActive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [recentCalls, setRecentCalls] = useStored("deck7-recents", ["Maya · 09:42", "Office · Yesterday"]);
  const [telemetry, setTelemetry] = useState({ speed: 0, rpm: 820, coolant: 89, fuel: 68, odometer: 24819 });
  const [quickBrightness, setQuickBrightness] = useState(settings.brightness);
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode; timer: number } | null>(null);

  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    const timer = window.setInterval(() => setTelemetry(current => ({ ...current, speed: Math.max(0, Math.min(86, current.speed + Math.round((Math.random() - 0.47) * 5))), rpm: Math.max(790, Math.min(3400, current.rpm + Math.round((Math.random() - 0.5) * 190))), coolant: 88 + Math.round(Math.random() * 3) })), 1700);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => { if (callActive) { const timer = window.setInterval(() => setCallSeconds(value => value + 1), 1000); return () => clearInterval(timer); } }, [callActive]);
  useEffect(() => { if (!isPlaying) return; const timer = window.setInterval(() => setProgress(value => value >= 100 ? 0 : value + 100 / 90), 1000); return () => clearInterval(timer); }, [isPlaying, trackIndex]);
  useEffect(() => () => { const audio = audioRef.current; if (audio) { window.clearInterval(audio.timer); void audio.ctx.close(); } }, []);
  useEffect(() => { setQuickBrightness(settings.brightness); }, [settings.brightness]);

  const navigate = (target: View) => { setView(target); setQuickOpen(false); const url = new URL(window.location.href); target === "home" ? url.searchParams.delete("screen") : url.searchParams.set("screen", target); history.pushState({}, "", url); };
  useEffect(() => { const onPop = () => { const id = new URLSearchParams(location.search).get("screen"); setView((appViews.some(item => item.id === id) || id === "home") ? id as View : "home"); }; addEventListener("popstate", onPop); return () => removeEventListener("popstate", onPop); }, []);
  const patchSettings = (patch: Partial<Settings>) => setSettings(current => ({ ...current, ...patch }));
  const toggleConnection = (key: keyof Settings["connections"]) => patchSettings({ connections: { ...settings.connections, [key]: !settings.connections[key] } });
  const unit = settings.miles ? "mi" : "km";
  const distance = (km: number) => settings.miles ? (km * 0.62137).toFixed(1) : km.toFixed(1);

  const stopAudio = () => {
    const audio = audioRef.current; if (!audio) return;
    window.clearInterval(audio.timer); try { audio.osc.stop(); } catch { /* already stopped */ }
    void audio.ctx.close(); audioRef.current = null; setIsPlaying(false);
  };
  const startAudio = async () => {
    if (audioRef.current) { stopAudio(); return; }
    const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    const ctx = new Context(); await ctx.resume();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle"; gain.gain.value = (musicVolume / 100) * 0.07;
    osc.connect(gain); gain.connect(ctx.destination); osc.start();
    let note = 0; const melody = tracks[trackIndex].notes;
    osc.frequency.value = melody[0];
    const timer = window.setInterval(() => { note = (note + 1) % melody.length; osc.frequency.setTargetAtTime(melody[note], ctx.currentTime, 0.06); }, 420);
    audioRef.current = { ctx, osc, gain, timer }; setIsPlaying(true);
  };
  const selectTrack = (index: number) => { if (audioRef.current) stopAudio(); setTrackIndex(index); setProgress(0); };
  const changeFrequency = (value: number) => { const bounded = Math.max(87.5, Math.min(108, Math.round(value * 10) / 10)); setFrequency(bounded); const match = stations.find(item => item.frequency === bounded); setSelectedStation(match?.name ?? "Manual FM"); };
  const startTrip = (place: string) => { setTripPlace(place); setTripActive(true); setTripMiles(place === "Home" ? 18.6 : place === "Work" ? 7.2 : place === "Fuel" ? 2.1 : 12.4); };

  const statusBar = <div className="status-bar">
    <button className="brand-lockup" onClick={() => navigate("home")} aria-label="Deck 7 home"><span className="brand-mark">7</span><span className="brand-name">DECK<span> / 7</span></span></button>
    <div className="status-right"><span className="status-item"><CircleDot size={14} className={settings.connections.gps ? "is-on" : ""} /> GPS</span><span className="status-item"><Bluetooth size={14} className={settings.connections.bluetooth ? "is-on" : ""} /> BT</span><span className="status-item voltage"><Zap size={13} /> 13.8 V</span><span className="status-item weather"><span className="weather-dot" /> 24°</span><button className="status-clock" onClick={() => setQuickOpen(value => !value)}>{timeText(now, settings.clock24)} <ChevronDown size={14} /></button></div>
  </div>;
  const dock = <nav className="dock" aria-label="Main dock">{settings.dock.map((id, index) => { const Icon = dockIcon[id] ?? Menu; return <button key={`${id}-${index}`} className={cx("dock-key", view === id && "active")} onClick={() => navigate(id === "apps" ? "apps" : id as View)}><Icon size={21} strokeWidth={1.8} /><span>{dockLabel[id] ?? id}</span></button>; })}</nav>;
  const pageHeading = (eyebrow: string, title: string, back = true) => <div className="page-heading">{back && <IconButton label="Back to home" onClick={() => navigate("home")}><ChevronLeft size={21} /></IconButton>}<div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div><span className="page-heading-spacer" /></div>;

  return <main className={cx("cockpit", !settings.night && "day-mode", settings.preset === "1920 × 720" && "wide-preset")}>
    {statusBar}
    {view === "home" && <section className="home-view">
      <div className="home-layout">
        <section className="clock-zone">
          <div className="eyebrow">{now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</div>
          <div className="hero-time">{timeText(now, settings.clock24)}</div>
          <div className="date-line">A good day for the open road.</div>
          <div className="trip-line"><span className="trip-icon"><Navigation size={17} /></span><div><span className="trip-label">{tripActive ? `TO ${tripPlace.toUpperCase()}` : "NEXT UP"}</span><strong>{tripActive ? `${distance(tripMiles)} ${unit} · 18 min` : "No active trip"}</strong></div><button className="quiet-arrow" onClick={() => navigate("navigate")} aria-label="Open navigation"><ChevronRight size={18} /></button></div>
          <button className="small-link" onClick={() => navigate("navigate")}><MapPinned size={15} /> {tripActive ? "View guidance" : "Choose a destination"}</button>
        </section>
        <section className="car-card" aria-label="Car visual and music player">
          <img src={HERO} alt="Graphite performance sedan at a mountain overlook at dusk" className="car-photo" />
          <div className="car-vignette" />
          <div className="car-card-top"><span className="drive-pill"><span className="live-dot" /> READY TO DRIVE</span><span className="photo-caption">TS7 · SIMULATED</span></div>
          <div className="car-caption"><span>THE ROAD, YOURS.</span><span>DECK 7 / DRIVE SYSTEM</span></div>
          <div className="now-playing-home"><div className="album-art"><Waves size={18} /></div><div className="now-meta"><span className="eyebrow">NOW PLAYING {isPlaying ? "· LIVE" : "· DEMO"}</span><strong>{tracks[trackIndex].title}</strong><span>{tracks[trackIndex].artist}</span></div><IconButton label={isPlaying ? "Pause demo" : "Play demo"} onClick={() => void startAudio()} className="play-round">{isPlaying ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}</IconButton><button className="open-music" onClick={() => navigate("music")} aria-label="Open music"><ChevronRight size={18} /></button></div>
        </section>
        <section className="guidance-card">
          <div className="guidance-top"><div><div className="eyebrow">{tripActive ? "ACTIVE PREVIEW" : "GUIDANCE"}</div><h2>{tripActive ? `To ${tripPlace}` : "Where to next?"}</h2></div><span className="guidance-icon"><Navigation size={19} /></span></div>
          {tripActive ? <><div className="turn-box"><span className="turn-arrow"><Navigation size={24} /></span><div><span className="turn-distance">IN 450 M</span><strong>Continue on the main road</strong></div></div><div className="route-foot"><span><strong>{distance(tripMiles)}</strong> {unit} left</span><span>18 min · simulated</span></div><button className="outline-button full" onClick={() => setTripActive(false)}>End preview trip</button></> : <><p className="guidance-copy">Start a preview trip from a saved place. Guidance is simulated.</p><div className="place-chips">{places.slice(0, 3).map(place => <button key={place} onClick={() => startTrip(place)}><span>{place === "Home" ? <House size={14} /> : place === "Fuel" ? <Fuel size={14} /> : <MapPinned size={14} />}</span>{place}</button>)}</div></>}
          <div className="card-footnote"><span className="sim-badge">SIMULATED</span><span>No live GPS or map</span></div>
        </section>
      </div>
      {dock}
    </section>}

    {view === "navigate" && <section className="feature-view nav-view">{pageHeading("TRIP PLANNER · SIMULATED", "Navigate")}<div className="nav-content"><div className="nav-destinations"><div className="section-label">SAVED PLACES</div>{places.map((place, index) => <button className="destination-row" key={place} onClick={() => startTrip(place)}><span className="destination-icon">{index === 0 ? <House size={19} /> : index === 3 ? <Fuel size={19} /> : <MapPinned size={19} />}</span><span><strong>{place}</strong><small>{["Your saved home", "Koramangala · saved", "Bengaluru airport", "Nearest fuel stop"][index]}</small></span><span className="destination-distance">{["18.6", "7.2", "12.4", "2.1"][index]} {unit}</span><ChevronRight size={17} /></button>)}</div><div className="route-panel"><div className="map-placeholder"><div className="map-road road-a"/><div className="map-road road-b"/><div className="map-road road-c"/><span className="map-pin start-pin"><CircleDot size={17} /></span><span className="map-pin end-pin"><Navigation size={17} /></span><span className="map-note">ROUTE PREVIEW · NO LIVE MAP</span></div>{tripActive ? <div className="route-summary"><span><strong>{distance(tripMiles)}</strong> {unit}</span><span>18 min · preview</span><button className="primary-button" onClick={() => navigate("home")}>Open guidance</button></div> : <div className="route-summary"><span>Select a saved place to preview your trip.</span></div>}</div></div><div className="sim-notice"><CircleDot size={14} /> Route guidance is illustrative only. Deck 7 does not use GPS or provide live navigation.</div></section>}

    {view === "radio" && <section className="feature-view">{pageHeading("FM RECEIVER · SIMULATED", "Radio")}<div className="radio-content"><div className="tuner-panel"><div className="tuner-band"><Radio size={16} /> FM · BENGALURU</div><div className="frequency"><span>{frequency.toFixed(1)}</span><small>MHz</small></div><div className="station-name">{selectedStation}</div><div className="tuner-range"><span>87.5</span><input aria-label="FM frequency" type="range" min="87.5" max="108" step="0.1" value={frequency} onChange={event => changeFrequency(Number(event.target.value))} /><span>108</span></div><div className="tuner-controls"><button className="outline-button" onClick={() => changeFrequency(frequency - 0.1)}><ChevronLeft size={17} /> −0.1</button><button className="seek-button" onClick={() => { const next = stations.find(item => item.frequency > frequency) ?? stations[0]; changeFrequency(next.frequency); }}><RotateCw size={17} /> SEEK</button><button className="outline-button" onClick={() => changeFrequency(frequency + 0.1)}>+0.1 <ChevronRight size={17} /></button></div></div><div className="presets-panel"><div className="section-label">BENGALURU PRESETS <span>6 STATIONS</span></div><div className="station-grid">{stations.map(item => <button key={item.name} className={cx("station-tile", selectedStation === item.name && "selected")} onClick={() => { changeFrequency(item.frequency); setSelectedStation(item.name); }}><span>{item.name}</span><strong>{item.frequency.toFixed(1)}</strong><small>FM</small></button>)}</div><div className="sim-notice"><CircleDot size={14} /> Tuning is simulated. No tuner hardware connected.</div></div></div></section>}

    {view === "music" && <section className="feature-view">{pageHeading("LOCAL DEMO PLAYER", "Music")}<div className="music-content"><div className="music-player-card"><div className="vinyl-wrap"><div className={cx("vinyl", isPlaying && "spinning")}><span className="vinyl-label"><Disc3 size={25} /></span></div></div><div className="music-track-title"><div className="eyebrow">NOW PLAYING · {tracks[trackIndex].artist.toUpperCase()}</div><h2>{tracks[trackIndex].title}</h2><span>Ambient demo · Synthesized in your browser</span></div><div className="progress-row"><span>{Math.floor(progress * 0.9 / 60)}:{String(Math.floor(progress * 0.9) % 60).padStart(2, "0")}</span><input aria-label="Track progress" type="range" min="0" max="100" value={progress} onChange={event => setProgress(Number(event.target.value))} /><span>1:30</span></div><div className="transport"><button aria-label="Previous track" onClick={() => selectTrack((trackIndex + tracks.length - 1) % tracks.length)}><SkipBack size={20} fill="currentColor" /></button><button className="transport-play" aria-label={isPlaying ? "Pause" : "Play"} onClick={() => void startAudio()}>{isPlaying ? <Pause size={23} fill="currentColor" /> : <Play size={23} fill="currentColor" />}</button><button aria-label="Next track" onClick={() => selectTrack((trackIndex + 1) % tracks.length)}><SkipForward size={20} fill="currentColor" /></button><span className="volume-inline"><Volume2 size={17} /><input aria-label="Music volume" type="range" min="0" max="100" value={musicVolume} onChange={event => { const value = Number(event.target.value); setMusicVolume(value); if (audioRef.current) audioRef.current.gain.gain.setTargetAtTime(value / 100 * 0.07, audioRef.current.ctx.currentTime, 0.04); }} /></span></div><div className="browser-audio-note"><Speaker size={14} /> Uses your browser audio · adjust volume before driving</div></div><div className="playlist"><div className="section-label">DEMO PLAYLIST <span>3 TRACKS</span></div>{tracks.map((track, index) => <button key={track.title} className={cx("track-row", index === trackIndex && "selected")} onClick={() => selectTrack(index)}><span className="track-index">{index === trackIndex && isPlaying ? <Waves size={15} /> : String(index + 1).padStart(2, "0")}</span><span><strong>{track.title}</strong><small>{track.artist} · {track.bpm} BPM</small></span>{index === trackIndex && <span className="track-active"><Check size={14} /></span>}</button>)}</div></div></section>}

    {view === "phone" && <section className="feature-view">{pageHeading("BLUETOOTH PREVIEW · SIMULATED", "Phone")}<div className="phone-content"><div className="dial-card"><div className="section-label">DIAL PAD</div><div className="dial-number">{phoneNumber || <span>Enter a number</span>}</div><div className="dial-grid">{["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(key => <button key={key} onClick={() => setPhoneNumber(value => value + key)}>{key}</button>)}</div><div className="dial-actions"><button className="call-button" onClick={() => { setCallActive(value => !value); if (!callActive) { setCallSeconds(0); setRecentCalls(current => [`${phoneNumber || "Bluetooth demo"} · Now`, ...current.slice(0, 2)]); } }}><PhoneCall size={18} /> {callActive ? `${String(Math.floor(callSeconds / 60)).padStart(2, "0")}:${String(callSeconds % 60).padStart(2, "0")} · End` : "Start demo call"}</button><IconButton label="Clear number" onClick={() => setPhoneNumber("")}><X size={18} /></IconButton></div></div><div className="recents-card"><div className="section-label">RECENT CALLS <span>LOCAL PREVIEW</span></div>{recentCalls.map((item, index) => <div className="recent-row" key={`${item}-${index}`}><span className="recent-avatar"><Phone size={16} /></span><span><strong>{item.split(" · ")[0]}</strong><small>{item.split(" · ")[1]}</small></span><button onClick={() => setPhoneNumber(item.split(" · ")[0])}><PhoneCall size={16} /></button></div>)}<div className="sim-notice"><Bluetooth size={14} /> No real calls are placed.</div></div></div></section>}

    {view === "climate" && <section className="feature-view">{pageHeading("CABIN CONTROLS · SIMULATED", "Climate")}<div className="climate-content"><div className="temp-pair">{[{ label: "DRIVER", value: driverTemp, set: setDriverTemp }, { label: "PASSENGER", value: passengerTemp, set: setPassengerTemp }].map(item => <div className="temp-card" key={item.label}><span className="section-label">{item.label}</span><div className="temp-readout"><Thermometer size={19} /><strong>{item.value}°</strong><span>C</span></div><div className="temp-actions"><button aria-label={`Lower ${item.label.toLowerCase()} temperature`} onClick={() => item.set(value => Math.max(16, value - 1))}><Minus size={17} /></button><div className="temp-scale"><span>16°</span><span>30°</span></div><button aria-label={`Raise ${item.label.toLowerCase()} temperature`} onClick={() => item.set(value => Math.min(30, value + 1))}><Plus size={17} /></button></div></div>)}</div><div className="climate-side"><div className="fan-card"><div><div className="section-label">FAN SPEED</div><strong className="fan-value">{fan}<small> / 7</small></strong></div><div className="fan-controls"><IconButton label="Reduce fan" onClick={() => setFan(value => Math.max(0, value - 1))}><Minus size={17} /></IconButton><div className="fan-bars">{Array.from({ length: 7 }, (_, i) => <span key={i} className={i < fan ? "on" : ""} />)}</div><IconButton label="Increase fan" onClick={() => setFan(value => Math.min(7, value + 1))}><Plus size={17} /></IconButton></div></div><div className="climate-toggles">{[{ id: "ac", label: "A/C", icon: Snowflake }, { id: "recirculate", label: "Recirculate", icon: RotateCw }, { id: "front", label: "Front defrost", icon: AirVent }, { id: "rear", label: "Rear defrost", icon: Waves }].map(item => { const Icon = item.icon; const active = climate[item.id as keyof typeof climate]; return <button key={item.id} className={cx("climate-toggle", active && "selected")} onClick={() => setClimate(value => ({ ...value, [item.id]: !value[item.id as keyof typeof value] }))}><Icon size={18} /><span>{item.label}</span><span className={cx("toggle-state", active && "on")}>{active ? "ON" : "OFF"}</span></button>; })}</div></div><div className="sim-notice"><Thermometer size={14} /> Display-only controls; not connected to vehicle climate.</div></div></section>}

    {view === "vehicle" && <section className="feature-view">{pageHeading("LIVE-FEELING · SIMULATED", "Vehicle")}<div className="vehicle-content"><div className="speed-card"><div className="speed-ring" style={{ "--speed": `${telemetry.speed * 1.9}deg` } as React.CSSProperties}><span><strong>{telemetry.speed}</strong><small>{settings.miles ? "MPH" : "KM/H"}</small></span></div><div className="speed-foot"><span><Gauge size={16} /> ENGINE</span><strong>{telemetry.rpm.toLocaleString()} <small>RPM</small></strong></div></div><div className="vehicle-metrics">{[{ title: "Coolant", value: `${telemetry.coolant}°`, sub: "Engine temperature", icon: Thermometer, pct: telemetry.coolant / 120 * 100 }, { title: "Fuel", value: `${telemetry.fuel}%`, sub: "Tank level · simulated", icon: Fuel, pct: telemetry.fuel }, { title: "Voltage", value: "13.8 V", sub: "System voltage", icon: BatteryCharging, pct: 78 }, { title: "Odometer", value: "24,819", sub: settings.miles ? "miles · sample data" : "km · sample data", icon: Activity, pct: 45 }].map(metric => { const Icon = metric.icon; return <div className="metric-card" key={metric.title}><span className="metric-icon"><Icon size={17} /></span><div><span className="eyebrow">{metric.title}</span><strong>{metric.value}</strong><small>{metric.sub}</small></div><div className="metric-meter"><i style={{ width: `${metric.pct}%` }} /></div></div>; })}</div><div className="sim-notice"><Zap size={14} /> All readings are sample data and are not from the vehicle.</div></div></section>}

    {view === "reverse" && <section className="feature-view reverse-view">{pageHeading("REAR VIEW · SIMULATED", "Reverse camera")}<div className="reverse-content"><div className="reverse-feed"><div className="reverse-banner"><span className="reverse-red-dot" /> REVERSE · LOOK AROUND BEFORE MOVING</div><div className="parking-lines"><span className="guide guide-left"/><span className="guide guide-mid"/><span className="guide guide-right"/><span className="range-line range-one"/><span className="range-line range-two"/><span className="range-line range-three"/></div><div className="reverse-obstacle"><span /> CAMERA PREVIEW · NO INPUT</div></div><div className="reverse-foot"><span><CircleDot size={15} /> Guidance overlay preview</span><button className="outline-button" onClick={() => navigate("home")}>Return home</button></div></div></section>}

    {view === "equalizer" && <section className="feature-view">{pageHeading("AUDIO PROFILE · ILLUSTRATIVE", "Equalizer")}<div className="eq-content"><div className="eq-presets">{["Flat", "Vocal", "Bass"].map(name => <button key={name} className={cx("eq-preset", eqLabel === name && "selected")} onClick={() => { setEqLabel(name); setEq(name === "Flat" ? [0, 0, 0, 0, 0, 0, 0] : name === "Vocal" ? [-1, 0, 1, 2, 2, 1, 0] : [3, 2, 0, -1, 0, 1, 2]); }}>{name}</button>)}</div><div className="eq-sliders">{["60", "150", "400", "1k", "2.4k", "6k", "12k"].map((band, index) => <label className="eq-band" key={band}><span>{index === 6 ? "+6" : "+6"}</span><input aria-label={`${band} Hz band`} type="range" min="-6" max="6" value={eq[index]} onChange={event => { const values = [...eq]; values[index] = Number(event.target.value); setEq(values); setEqLabel("Custom"); }} /><span>{band} Hz</span></label>)}</div><div className="balance-row"><label>FADE <input type="range" min="-10" max="10" defaultValue="0" /><span>F</span><b>0</b><span>R</span></label><label>BALANCE <input type="range" min="-10" max="10" defaultValue="0" /><span>L</span><b>0</b><span>R</span></label></div><div className="sim-notice"><SlidersHorizontal size={14} /> Settings are visual only and do not process audio.</div></div></section>}

    {view === "apps" && <section className="feature-view">{pageHeading("YOUR TS7 HOME", "Apps", false)}<div className="apps-content"><div className="apps-grid">{appViews.filter(item => item.id !== "settings").map(item => { const Icon = item.icon; return <button key={item.id} className="app-tile" onClick={() => navigate(item.id)}><span className="app-icon"><Icon size={22} /></span><span><strong>{item.label}</strong><small>{item.sub}</small></span><ChevronRight size={17} /></button>; })}</div><button className="settings-banner" onClick={() => navigate("settings")}><span className="app-icon"><Settings2 size={21} /></span><span><strong>Apps & settings</strong><small>Clock, units, dock, appearance and panel size</small></span><ChevronRight size={18} /></button><div className="app-disclaimer"><span className="sim-badge">BROWSER LAUNCHER</span><span>Not a replacement Android home app · no vehicle integrations</span></div></div></section>}

    {view === "settings" && <section className="feature-view">{pageHeading("PERSONALIZE THIS DEVICE", "Settings")}<div className="settings-content"><div className="settings-column"><div className="settings-group"><div className="section-label">DISPLAY</div><div className="setting-row"><span><Clock3 size={17} /> Clock format</span><button className="seg-control" onClick={() => patchSettings({ clock24: !settings.clock24 })}><span className={!settings.clock24 ? "selected" : ""}>12h</span><span className={settings.clock24 ? "selected" : ""}>24h</span></button></div><div className="setting-row"><span><Navigation size={17} /> Distance units</span><button className="seg-control" onClick={() => patchSettings({ miles: !settings.miles })}><span className={!settings.miles ? "selected" : ""}>km</span><span className={settings.miles ? "selected" : ""}>mi</span></button></div><div className="setting-row"><span>{settings.night ? <Moon size={17} /> : <Sun size={17} />} Appearance</span><button className={cx("switch", settings.night && "on")} onClick={() => patchSettings({ night: !settings.night })}><span /></button></div><div className="setting-row"><span><CarFront size={17} /> TS7 panel preset</span><select value={settings.preset} onChange={event => patchSettings({ preset: event.target.value })}><option>1024 × 600</option><option>1280 × 720</option><option>1920 × 720</option></select></div></div><div className="settings-group"><div className="section-label">DOCK ORDER <span>USE ARROWS TO REORDER</span></div>{settings.dock.map((id, index) => <div className="dock-edit-row" key={`${id}-${index}`}><span className="dock-edit-index">0{index + 1}</span><span>{dockLabel[id] ?? id}</span><div><button aria-label={`Move ${dockLabel[id]} left`} disabled={index === 0} onClick={() => { const dock = [...settings.dock]; [dock[index - 1], dock[index]] = [dock[index], dock[index - 1]]; patchSettings({ dock }); }}><ChevronLeft size={16} /></button><button aria-label={`Move ${dockLabel[id]} right`} disabled={index === settings.dock.length - 1} onClick={() => { const dock = [...settings.dock]; [dock[index + 1], dock[index]] = [dock[index], dock[index + 1]]; patchSettings({ dock }); }}><ChevronRight size={16} /></button></div></div>)}</div></div><div className="settings-side"><div className="settings-group"><div className="section-label">QUICK CONTROL DEFAULTS</div><label className="setting-slider"><span><Sun size={16} /> Brightness <b>{settings.brightness}%</b></span><input type="range" min="20" max="100" value={settings.brightness} onChange={event => patchSettings({ brightness: Number(event.target.value) })} /></label><label className="setting-slider"><span><Volume2 size={16} /> System volume <b>{settings.volume}%</b></span><input type="range" min="0" max="100" value={settings.volume} onChange={event => patchSettings({ volume: Number(event.target.value) })} /></label></div><div className="local-note"><Check size={16} /><div><strong>Saved on this device</strong><span>No account. Preferences stay in this browser.</span></div></div><div className="sim-notice"><Wifi size={14} /> GPS, radio, climate, phone and reverse camera are not hardware-connected.</div></div></div></section>}

    {quickOpen && <><button className="sheet-backdrop" aria-label="Close quick controls" onClick={() => setQuickOpen(false)} /><section className="quick-sheet"><div className="sheet-handle" /><div className="sheet-heading"><div><span className="eyebrow">DECK 7 CONTROLS</span><h2>Quick settings</h2></div><IconButton label="Close quick controls" onClick={() => setQuickOpen(false)}><X size={19} /></IconButton></div><label className="quick-slider"><span><Sun size={17} /> Brightness <b>{quickBrightness}%</b></span><input type="range" min="20" max="100" value={quickBrightness} onChange={event => { const value = Number(event.target.value); setQuickBrightness(value); patchSettings({ brightness: value }); }} /></label><label className="quick-slider"><span><Volume2 size={17} /> System volume <b>{settings.volume}%</b></span><input type="range" min="0" max="100" value={settings.volume} onChange={event => patchSettings({ volume: Number(event.target.value) })} /></label><div className="quick-toggles"><button onClick={() => toggleConnection("wifi")} className={settings.connections.wifi ? "selected" : ""}><Wifi size={18} />Wi-Fi<span>{settings.connections.wifi ? "ON" : "OFF"}</span></button><button onClick={() => toggleConnection("bluetooth")} className={settings.connections.bluetooth ? "selected" : ""}><Bluetooth size={18} />Bluetooth<span>{settings.connections.bluetooth ? "ON" : "OFF"}</span></button><button onClick={() => toggleConnection("gps")} className={settings.connections.gps ? "selected" : ""}><CircleDot size={18} />GPS<span>{settings.connections.gps ? "ON" : "OFF"}</span></button><button onClick={() => patchSettings({ night: !settings.night })} className={settings.night ? "selected" : ""}>{settings.night ? <Moon size={18} /> : <Sun size={18} />}Night mode<span>{settings.night ? "ON" : "OFF"}</span></button></div><div className="sheet-footnote"><Power size={14} /> Connection switches only change this browser preview.</div></section></>}
  </main>;
}
