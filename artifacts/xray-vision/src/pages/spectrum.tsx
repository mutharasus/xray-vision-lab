import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Eye } from "lucide-react";

// position 0..100 maps log10(wavelength m) from 3 (radio) to -13 (gamma)
const BANDS = [
  { name: "Radio", from: 3, to: -1, color: "#7a5cff", example: "Pulsar beams, cold hydrogen gas", scale: "a building", telescope: "Very Large Array" },
  { name: "Microwave", from: -1, to: -3, color: "#5b8cff", example: "Afterglow of the Big Bang", scale: "a butterfly", telescope: "Planck" },
  { name: "Infrared", from: -3, to: -6.15, color: "#ff5a3c", example: "Dusty baby stars, warm planets", scale: "a pinhead", telescope: "JWST" },
  { name: "Visible Light", from: -6.15, to: -6.42, color: "#ffe14d", example: "Sunlight, starlight, your bedroom lamp", scale: "a cell", telescope: "Your eyes / Hubble" },
  { name: "Ultraviolet", from: -6.42, to: -8, color: "#c35bff", example: "Young hot stars", scale: "a virus", telescope: "GALEX" },
  { name: "X-Rays", from: -8, to: -11, color: "#2ef2d0", example: "Exploding stars, gas swirling into black holes", scale: "an atom", telescope: "Chandra" },
  { name: "Gamma Rays", from: -11, to: -13, color: "#ff3fa4", example: "Gamma-ray bursts, colliding neutron stars", scale: "an atomic nucleus", telescope: "Fermi" },
];

const posToLog = (p: number) => 3 - (p / 100) * 16;
const logToPos = (l: number) => ((3 - l) / 16) * 100;

function fmtLen(m: number) {
  const units: [number, string][] = [[1e3, "km"], [1, "m"], [1e-2, "cm"], [1e-3, "mm"], [1e-6, "micrometers"], [1e-9, "nanometers"], [1e-12, "picometers"]];
  for (const [u, n] of units) if (m >= u) return `${(m / u).toPrecision(3)} ${n}`;
  return `${(m / 1e-15).toPrecision(3)} femtometers`;
}

export default function Spectrum() {
  const [pos, setPos] = useState(logToPos(-9.4));
  const log = posToLog(pos);
  const wl = Math.pow(10, log);
  const band = BANDS.find((b) => log <= b.from && log >= b.to) ?? BANDS[BANDS.length - 1];
  const temp = 2.898e-3 / wl;
  const visL = logToPos(-6.15), visR = logToPos(-6.42);
  const waves = Math.min(60, Math.max(2, Math.round((pos / 100) * 60)));

  return (
    <div className="mx-auto max-w-[1300px] px-4 pb-20 pt-10 md:px-8">
      <p className="tick-label">Electromagnetic spectrum explorer</p>
      <h1 className="mt-2 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-none">Light comes in sizes.<br /><span className="text-accent">You see almost none of them.</span></h1>

      <section className="panel mt-10 p-5 md:p-8">
        <div className="relative h-24 overflow-hidden rounded-xl" style={{ background: `linear-gradient(90deg, ${BANDS.map((b) => `${b.color} ${logToPos((b.from + b.to) / 2)}%`).join(",")})` }}>
          <div className="absolute inset-0 bg-background/55" />
          <svg viewBox="0 0 1000 96" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d={Array.from({ length: 401 }, (_, i) => { const x = i * 2.5; const f = Math.pow(10, (x / 1000) * 2.2); return `${i ? "L" : "M"}${x},${48 + Math.sin(x * 0.012 * f * f) * 30}`; }).join(" ")} fill="none" stroke="#f4ecd8" strokeOpacity=".55" strokeWidth="1.5" />
          </svg>
          <div className="absolute inset-y-0 border-x-2 border-primary bg-primary/25" style={{ left: `${visL}%`, width: `${Math.max(0.6, visR - visL)}%` }} />
          <div className="absolute inset-y-0 w-0.5 bg-foreground transition-[left] duration-75" style={{ left: `${pos}%` }} />
        </div>
        <input type="range" min={0} max={100} step={0.1} value={pos} onChange={(e) => setPos(Number(e.target.value))} data-testid="input-spectrum" className="xr-range mt-4" style={{ ["--c" as string]: band.color, ["--p" as string]: `${pos}%` }} />
        <div className="mt-3 flex flex-wrap gap-2">
          {BANDS.map((b) => (
            <button key={b.name} data-testid={`button-band-${b.name.toLowerCase().replace(/\s+/g, "-")}`} onClick={() => setPos(logToPos((b.from + b.to) / 2))}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-all ${band.name === b.name ? "text-background" : "border-border hover:border-foreground/40"}`}
              style={band.name === b.name ? { background: b.color, borderColor: b.color } : undefined}>
              {b.name}{b.name === "X-Rays" ? " / Chandra" : ""}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.2fr_1fr]">
          <div key={band.name} className="rise">
            <p className="tick-label">You are looking at</p>
            <h2 className="font-display text-5xl font-extrabold" style={{ color: band.color }} data-testid="text-band-name">{band.name}</h2>
            <p className="mt-3 text-lg">{band.example}.</p>
            <p className="mt-1 text-muted-foreground">Best telescope: <span className="text-foreground">{band.telescope}</span></p>
            {band.name === "X-Rays" && <p className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm">This is Chandra's territory. X-rays are absorbed by our atmosphere, so Chandra orbits up to a third of the way to the Moon to catch them.</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-secondary/60 p-4"><p className="tick-label">Wavelength</p><p className="mt-1 font-mono text-xl" data-testid="text-wavelength">{fmtLen(wl)}</p><p className="text-xs text-muted-foreground">About the size of {band.scale}</p></div>
            <div className="rounded-xl bg-secondary/60 p-4"><p className="tick-label">Glows when hotter than</p><p className="mt-1 font-mono text-xl" data-testid="text-temperature">{temp < 1 ? temp.toFixed(3) : Math.round(temp).toLocaleString()} K</p><p className="text-xs text-muted-foreground">Peak emission temperature</p></div>
            <div className="col-span-2 rounded-xl bg-secondary/60 p-4">
              <p className="tick-label">Wave crests across this box</p>
              <svg viewBox="0 0 300 40" className="mt-2 h-10 w-full"><path d={Array.from({ length: 301 }, (_, x) => `${x ? "L" : "M"}${x},${20 + Math.sin((x / 300) * waves * Math.PI * 2) * 14}`).join(" ")} fill="none" stroke={band.color} strokeWidth="2" /></svg>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-8 lg:grid-cols-2">
        <div>
          <p className="tick-label flex items-center gap-2"><Eye className="h-3.5 w-3.5" /> The tiny sliver</p>
          <h2 className="mt-2 font-display text-4xl font-bold">Your eyes see about 0.0035% of the spectrum.</h2>
          <p className="mt-4 text-muted-foreground">If the whole spectrum were a 10 km road, visible light would be a strip about as wide as your hand. Everything else, including the X-rays from a dying star, rushes past you invisible.</p>
          <div className="mt-6 h-3 w-full rounded-full bg-secondary"><div className="h-3 rounded-full bg-primary" style={{ marginLeft: `${visL}%`, width: "4px" }} /></div>
        </div>
        <div className="panel p-6">
          <p className="tick-label">How false color works</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Three invisible energies become three colors.</h3>
          <div className="mt-5 space-y-3">
            {[["Low energy X-rays", "0.5 - 1.2 keV", "#ff3b2f", "Red"], ["Medium energy X-rays", "1.2 - 2.0 keV", "#33f06a", "Green"], ["High energy X-rays", "2.0 - 7.0 keV", "#3d7bff", "Blue"]].map(([n, e, c, cn]) => (
              <div key={n} className="flex items-center gap-3">
                <div className="flex-1 rounded-lg border border-border bg-background/50 p-3"><p className="font-semibold">{n}</p><p className="font-mono text-xs text-muted-foreground">{e}</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="w-24 rounded-lg p-3 text-center font-bold text-background" style={{ background: c }}>{cn}</div>
              </div>
            ))}
          </div>
          <div className="relative mx-auto mt-6 h-28 w-40">
            {["#ff3b2f", "#33f06a", "#3d7bff"].map((c, i) => <span key={c} className="absolute h-20 w-20 rounded-full mix-blend-screen" style={{ background: c, left: [0, 40, 20][i], top: [0, 0, 30][i] }} />)}
          </div>
          <p className="text-center text-sm text-muted-foreground">Where all three overlap, the gas is bright in every energy and turns white.</p>
          <Link href="/lab" data-testid="link-try-lab" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-primary-foreground">Try it on real data <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
