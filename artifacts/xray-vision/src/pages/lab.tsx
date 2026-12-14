import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetTarget, useGetCreation, useCreateCreation, useRecordMissionCompletion, useListTargets,
  getGetTargetQueryKey, getGetCreationQueryKey, getListCreationsQueryKey, getGetLabStatsQueryKey, getListTargetsQueryKey,
} from "@workspace/api-client-react";
import type { CosmicTarget, LabSettings, BandSettings } from "@workspace/api-client-react";
import {
  Download, Save, Eye, EyeOff, RotateCcw, Sparkles, Compass, SlidersHorizontal, Columns2, SplitSquareHorizontal,
  Crosshair, CheckCircle2, XCircle, ChevronRight, Trophy, X,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  BAND_KEYS, BAND_NAMES, PALETTES, assetUrl, defaultSettings, rawSettings, detectPalette, histogram, loadBands, renderToCanvas,
  getExplorerName, setExplorerName, markTargetCompleted, incrementMyCreations, type BandData, type BandKey,
} from "@/lib/xray";

type Mode = "workbench" | "mission" | "compare";

function Range({ label, value, min, max, step, color, onChange, fmt, testId }: {
  label: string; value: number; min: number; max: number; step: number; color: string; onChange: (v: number) => void; fmt?: (v: number) => string; testId: string;
}) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{fmt ? fmt(value) : value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} data-testid={testId} onChange={(e) => onChange(Number(e.target.value))}
        className="xr-range" style={{ ["--c" as string]: color, ["--p" as string]: `${p}%` }} />
    </label>
  );
}

function Histogram({ data, band, color }: { data: number[]; band: BandSettings; color: string }) {
  const path = useMemo(() => {
    const logs = data.map((v) => Math.log1p(v));
    const max = Math.max(...logs.slice(1), 1);
    return `M0,60 ${logs.map((v, i) => `L${i},${60 - Math.min(1, v / max) * 58}`).join(" ")} L255,60 Z`;
  }, [data]);
  const curve = Array.from({ length: 33 }, (_, i) => {
    const x = i * 8;
    let t = (x - band.blackPoint) / Math.max(1, band.whitePoint - band.blackPoint);
    t = Math.min(1, Math.max(0, t));
    return `${i ? "L" : "M"}${x},${60 - Math.pow(t, 1 / band.gamma) * 58}`;
  }).join(" ");
  return (
    <div className="relative rounded-lg border border-border bg-background/60 p-2">
      <svg viewBox="0 0 255 60" preserveAspectRatio="none" className="h-20 w-full">
        <rect x={0} y={0} width={band.blackPoint} height={60} fill="#000" opacity={0.55} />
        <rect x={band.whitePoint} y={0} width={255 - band.whitePoint} height={60} fill={color} opacity={0.12} />
        <path d={path} fill={color} opacity={0.55} />
        <path d={curve} fill="none" stroke="#f4ecd8" strokeWidth={1.2} strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
        <line x1={band.blackPoint} x2={band.blackPoint} y1={0} y2={60} stroke="#f4ecd8" vectorEffect="non-scaling-stroke" />
        <line x1={band.whitePoint} x2={band.whitePoint} y1={0} y2={60} stroke={color} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground"><span>dark pixels</span><span>dashed = levels curve</span><span>bright</span></div>
    </div>
  );
}

export default function Lab() {
  const params = useParams<{ slug?: string }>();
  const slug = params.slug || "cas-a";
  const search = useSearch();
  const remixId = Number(new URLSearchParams(search).get("remix")) || 0;
  const target = useGetTarget(slug, { query: { enabled: !!slug, queryKey: getGetTargetQueryKey(slug) } });
  const remix = useGetCreation(remixId, { query: { enabled: !!remixId, queryKey: getGetCreationQueryKey(remixId) } });
  const targets = useListTargets({ query: { queryKey: getListTargetsQueryKey() } });

  if (target.isLoading) return <LabSkeleton />;
  if (target.isError || !target.data) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="tick-label">Target not found</p>
        <h1 className="mt-2 font-display text-4xl font-bold">No signal from "{slug}".</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => target.refetch()} data-testid="button-retry-target" className="rounded-full border border-border px-5 py-2 font-semibold">Retry</button>
          <Link href="/lab/cas-a" data-testid="link-default-target" className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Open Cassiopeia A</Link>
        </div>
      </div>
    );
  }
  return <Workbench key={target.data.slug} target={target.data} remixSettings={remix.data?.targetSlug === slug ? remix.data.settings : undefined} remixTitle={remix.data?.title} allTargets={targets.data ?? []} />;
}

function LabSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-6 md:px-8 lg:grid-cols-[1fr_420px]">
      <div className="aspect-square w-full animate-pulse rounded-2xl bg-secondary/60 lg:aspect-auto lg:h-[78dvh]" />
      <div className="space-y-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary/60" />)}</div>
    </div>
  );
}

function Workbench({ target, remixSettings, remixTitle, allTargets }: { target: CosmicTarget; remixSettings?: LabSettings; remixTitle?: string; allTargets: CosmicTarget[] }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<BandData | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [settings, setSettings] = useState<LabSettings>(() => remixSettings ?? rawSettings(target));
  const [active, setActive] = useState<BandKey>("low");
  const [mode, setMode] = useState<Mode>(() => (remixSettings ? "workbench" : "mission"));
  const [compareView, setCompareView] = useState<"split" | "side">("split");
  const [split, setSplit] = useState(50);
  const [showHotspots, setShowHotspots] = useState(false);
  const [openSpot, setOpenSpot] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [flash, setFlash] = useState(0);
  const remixApplied = useRef(false);

  useEffect(() => {
    if (remixSettings && !remixApplied.current) {
      remixApplied.current = true;
      setSettings(remixSettings);
      setMode("workbench");
      toast({ title: "Remix loaded", description: remixTitle ? `Starting from "${remixTitle}"` : undefined });
    }
  }, [remixSettings, remixTitle, toast]);

  useEffect(() => {
    let alive = true;
    setLoadErr(false);
    loadBands(target).then((d) => alive && setData(d)).catch(() => alive && setLoadErr(true));
    return () => { alive = false; };
  }, [target, reloadTick]);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    const id = requestAnimationFrame(() => canvasRef.current && renderToCanvas(canvasRef.current, data, settings));
    return () => cancelAnimationFrame(id);
  }, [data, settings]);

  const hists = useMemo(() => data ? { low: histogram(data.low), medium: histogram(data.medium), high: histogram(data.high) } : null, [data]);
  const palette = detectPalette(settings);
  const band = settings[active];
  const bandColor = settings.colorizeEnabled ? band.color : "#e8e2d0";

  const setBand = (k: BandKey, patch: Partial<BandSettings>) => setSettings((s) => ({ ...s, [k]: { ...s[k], ...patch } }));
  const applyPalette = (colors: [string, string, string]) => {
    setSettings((s) => ({ ...s, colorizeEnabled: true, low: { ...s.low, color: colors[0] }, medium: { ...s.medium, color: colors[1] }, high: { ...s.high, color: colors[2] } }));
    setFlash((f) => f + 1);
  };

  const download = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${target.slug}-${palette.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
  };

  const nasaUrl = assetUrl(target.nasaImageUrl);
  const isCompare = mode === "compare";
  const aspect = data ? `${data.w} / ${data.h}` : "1 / 1";

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-5 md:px-8">
      {/* header */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0">
          <p className="tick-label">{target.category} / {target.constellation} / {target.distanceLightYears}</p>
          <h1 className="font-display text-3xl font-extrabold md:text-4xl" data-testid="text-target-name">{target.name} <span className="text-lg font-semibold text-primary">{target.subtitle}</span></h1>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {allTargets.map((t) => (
            <Link key={t.slug} href={`/lab/${t.slug}`} data-testid={`link-target-${t.slug}`} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${t.slug === target.slug ? "bg-secondary text-foreground ring-1 ring-primary/60" : "text-muted-foreground hover:text-foreground"}`}>{t.name}</Link>
          ))}
        </div>
        <div className="ml-auto flex rounded-full border border-border bg-card p-1">
          {([["mission", "Guided Mission", Compass], ["workbench", "Free Play", SlidersHorizontal], ["compare", "Compare with NASA", Columns2]] as const).map(([m, l, Icon]) => (
            <button key={m} onClick={() => setMode(m)} data-testid={`button-mode-${m}`} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-all ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="h-4 w-4" /><span className="hidden md:inline">{l}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        {/* stage */}
        <div className="panel relative overflow-hidden p-3 md:p-4 lg:sticky lg:top-20">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-full bg-background/70 px-3 py-1 font-mono text-[11px]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> LIVE / {palette}</span>
            {isCompare && (
              <div className="flex rounded-full border border-border p-0.5">
                <button onClick={() => setCompareView("split")} data-testid="button-view-split" className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${compareView === "split" ? "bg-secondary" : "text-muted-foreground"}`}><SplitSquareHorizontal className="h-3.5 w-3.5" /> Split</button>
                <button onClick={() => setCompareView("side")} data-testid="button-view-side" className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${compareView === "side" ? "bg-secondary" : "text-muted-foreground"}`}><Columns2 className="h-3.5 w-3.5" /> Side by side</button>
              </div>
            )}
            <button onClick={() => setShowHotspots((v) => !v)} data-testid="button-toggle-hotspots" className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${showHotspots ? "border-accent bg-accent/15 text-accent" : "border-border text-muted-foreground"}`}><Crosshair className="h-3.5 w-3.5" /> Science hotspots</button>
            <div className="ml-auto flex gap-2">
              <button onClick={download} disabled={!data} data-testid="button-download" className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-semibold hover:bg-secondary disabled:opacity-40"><Download className="h-4 w-4" /> PNG</button>
              <button onClick={() => setSaveOpen(true)} disabled={!data} data-testid="button-open-save" className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-40"><Save className="h-4 w-4" /> Save to gallery</button>
            </div>
          </div>

          <div className={isCompare && compareView === "side" ? "grid gap-3 sm:grid-cols-2" : "relative mx-auto max-h-[70dvh] lg:max-h-[calc(100dvh-16rem)]"} style={!(isCompare && compareView === "side") ? { aspectRatio: aspect, maxWidth: `min(100%, calc((100dvh - 16rem) * ${data ? data.w / data.h : 1}))` } : undefined}>
            <div
              className={`${isCompare && compareView === "split" ? "absolute inset-0 z-10" : "relative"} overflow-hidden rounded-xl bg-[#020308]`}
              style={{ aspectRatio: aspect, clipPath: isCompare && compareView === "split" ? `inset(0 ${100 - split}% 0 0)` : undefined }}
            >
              <canvas ref={canvasRef} data-testid="canvas-lab" className={`h-full w-full transition-opacity duration-700 ${data ? "opacity-100" : "opacity-0"}`} />
              {flash > 0 && <div key={flash} className="pointer-events-none absolute inset-0 bg-primary/20 animate-out fade-out duration-700 fill-mode-forwards" />}
              {!data && !loadErr && (
                <div className="absolute inset-0 overflow-hidden">
                  <div className="scanline absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-accent/15 to-transparent" />
                  <p className="absolute inset-0 flex items-center justify-center tick-label">Downloading photons from Chandra</p>
                </div>
              )}
              {loadErr && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
                  <p className="font-display text-xl">The band images didn't arrive.</p>
                  <button onClick={() => setReloadTick((t) => t + 1)} data-testid="button-retry-bands" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Retry download</button>
                </div>
              )}
              {isCompare && <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 font-mono text-[10px] uppercase">Your image</span>}
              {showHotspots && target.hotspots.map((h, i) => (
                <div key={h.id} className="absolute z-20" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
                  <button onClick={() => setOpenSpot(openSpot === h.id ? null : h.id)} data-testid={`button-hotspot-${h.id}`} className="relative -translate-x-1/2 -translate-y-1/2 rise" style={{ animationDelay: `${i * 0.08}s` }}>
                    <span className="pulse-ring absolute inset-0 rounded-full border-2 border-accent" />
                    <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-accent bg-background/80 font-mono text-xs font-bold text-accent">{i + 1}</span>
                  </button>
                  {openSpot === h.id && (
                    <div className={`rise absolute top-5 w-60 rounded-xl border border-accent/50 bg-popover p-3 text-left shadow-2xl ${h.x > 55 ? "right-2" : "left-2"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display font-bold">{h.title}</p>
                        <button onClick={() => setOpenSpot(null)} data-testid={`button-close-hotspot-${h.id}`}><X className="h-3.5 w-3.5" /></button>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-accent">{h.energyType}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{h.description}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isCompare && (
              <div className={`${compareView === "split" ? "absolute inset-0" : "relative"} overflow-hidden rounded-xl bg-[#020308]`} style={{ aspectRatio: aspect }}>
                <img src={nasaUrl} crossOrigin="anonymous" alt={`Official NASA Chandra image of ${target.name}`} className="h-full w-full object-cover" data-testid="img-nasa" />
                <span className={`absolute top-3 rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] uppercase text-primary-foreground ${compareView === "split" ? "right-3" : "left-3"}`}>NASA official</span>
              </div>
            )}
            {isCompare && compareView === "split" && (
              <>
                <div className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-primary" style={{ left: `${split}%` }} />
                <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} data-testid="input-split" aria-label="Comparison slider"
                  className="split-range absolute inset-x-0 top-1/2 z-30 -translate-y-1/2 w-full" />
              </>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span data-testid="text-nasa-credit">X-ray data & reference image credit: {target.nasaCredit}</span>
            <a
              href="https://chandra.harvard.edu/photo/openFITS/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-border underline-offset-4 hover:text-foreground"
            >
              NASA Chandra OpenFITS
            </a>
          </div>
        </div>

        {/* side panel */}
        <aside className="space-y-4 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto lg:pr-1.5">
          {mode === "mission" ? (
            <MissionPanel
              target={target}
              settings={settings}
              onApplyRaw={() => setSettings(rawSettings(target))}
              onApplyDefault={() => setSettings(defaultSettings(target))}
              onCompare={() => setMode("compare")}
              onSettings={setSettings}
              onHotspots={() => setShowHotspots(true)}
              qcInvalidate={() => qc.invalidateQueries({ queryKey: getGetLabStatsQueryKey() })}
            />
          ) : isCompare ? (
            <div className="panel p-5 rise">
              <p className="tick-label">Compare with NASA</p>
              <h3 className="mt-1 font-display text-2xl font-bold">How close did you get?</h3>
              <p className="mt-2 text-sm text-muted-foreground">{target.scienceStory}</p>
              <p className="tick-label mt-5">What the colors reveal</p>
              <div className="mt-2 space-y-2">
                {BAND_KEYS.map((k) => (
                  <div key={k} className="flex gap-3 rounded-lg bg-secondary/50 p-3">
                    <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: settings[k].color }} />
                    <div><p className="text-sm font-semibold">{target.bands[k].label} <span className="font-mono text-[11px] text-muted-foreground">{target.bands[k].energyRange}</span></p><p className="text-xs text-muted-foreground">{target.bands[k].meaning}</p></div>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowHotspots(true)} data-testid="button-show-hotspots" className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-accent/60 py-2.5 text-sm font-semibold text-accent hover:bg-accent/10"><Crosshair className="h-4 w-4" /> Reveal {target.hotspots.length} science hotspots</button>
              <button onClick={() => setMode("workbench")} data-testid="button-back-workbench" className="mt-2 w-full rounded-full py-2 text-sm text-muted-foreground hover:text-foreground">Back to the controls</button>
            </div>
          ) : null}

          {mode !== "compare" && (
            <>
              {/* band selector */}
              <div className="panel p-4">
                <div className="flex items-center justify-between">
                  <p className="tick-label">Energy bands</p>
                  <div className="flex rounded-full border border-border p-0.5 text-xs font-semibold">
                    <button onClick={() => setSettings((s) => ({ ...s, colorizeEnabled: false }))} data-testid="button-grayscale" className={`rounded-full px-3 py-1 ${!settings.colorizeEnabled ? "bg-foreground text-background" : "text-muted-foreground"}`}>Grayscale</button>
                    <button onClick={() => setSettings((s) => ({ ...s, colorizeEnabled: true }))} data-testid="button-false-color" className={`rounded-full px-3 py-1 ${settings.colorizeEnabled ? "bg-gradient-to-r from-[#ff3b2f] via-[#33c06a] to-[#3d7bff] text-white" : "text-muted-foreground"}`}>False color</button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {BAND_KEYS.map((k) => {
                    const b = settings[k];
                    const c = settings.colorizeEnabled ? b.color : "#e8e2d0";
                    return (
                      <div key={k} onClick={() => setActive(k)} data-testid={`button-band-${k}`} role="button"
                        className={`relative cursor-pointer rounded-xl border p-2.5 transition-all ${active === k ? "bg-secondary" : "border-border opacity-80 hover:opacity-100"}`} style={active === k ? { borderColor: c } : undefined}>
                        <div className="flex items-center justify-between">
                          <span className="h-3 w-3 rounded-full" style={{ background: c, opacity: b.visible ? 1 : 0.25 }} />
                          <button onClick={(e) => { e.stopPropagation(); setBand(k, { visible: !b.visible }); }} data-testid={`button-visible-${k}`} className="text-muted-foreground hover:text-foreground" aria-label="Toggle band">
                            {b.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className={`mt-2 text-sm font-bold leading-tight ${b.visible ? "" : "line-through opacity-50"}`}>{BAND_NAMES[k]}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{target.bands[k].energyRange}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* levels */}
              <div className="panel p-4" key={active}>
                <div className="flex items-center justify-between">
                  <p className="tick-label">Levels / {BAND_NAMES[active]}</p>
                  <button onClick={() => setBand(active, { blackPoint: target.bands[active].defaultBlack, gamma: target.bands[active].defaultGamma, whitePoint: target.bands[active].defaultWhite, opacity: 100 })} data-testid="button-reset-band" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><RotateCcw className="h-3 w-3" /> Reset</button>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{target.bands[active].meaning}</p>
                <div className="mt-3">{hists ? <Histogram data={hists[active]} band={band} color={bandColor} /> : <div className="h-24 animate-pulse rounded-lg bg-secondary" />}</div>
                <div className="mt-3 space-y-2">
                  <Range label="Black point" value={band.blackPoint} min={0} max={100} step={1} color={bandColor} onChange={(v) => setBand(active, { blackPoint: v })} testId="input-black" />
                  <Range label="Midtone gamma" value={band.gamma} min={0.2} max={3} step={0.05} color={bandColor} fmt={(v) => v.toFixed(2)} onChange={(v) => setBand(active, { gamma: v })} testId="input-gamma" />
                  <Range label="White point" value={band.whitePoint} min={100} max={255} step={1} color={bandColor} onChange={(v) => setBand(active, { whitePoint: v })} testId="input-white" />
                  <Range label="Opacity" value={band.opacity} min={0} max={100} step={1} color={bandColor} fmt={(v) => `${v}%`} onChange={(v) => setBand(active, { opacity: v })} testId="input-opacity" />
                </div>
                <p className="mt-3 rounded-lg bg-background/50 p-2.5 text-xs text-muted-foreground"><span className="font-semibold text-foreground">Why not just Brightness?</span> Brightness lifts every pixel, including the noise. Levels stretches only the range where the real signal lives, so faint gas glows while empty space stays dark.</p>
              </div>

              {/* color */}
              <div className="panel p-4">
                <p className="tick-label">Colorize</p>
                <div className="mt-3 grid grid-cols-1 gap-1.5">
                  {PALETTES.map((p) => (
                    <button key={p.name} onClick={() => applyPalette(p.colors)} data-testid={`button-palette-${p.name.toLowerCase().replace(/\s+/g, "-")}`}
                      className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition-all hover:translate-x-0.5 ${palette === p.name ? "border-primary bg-primary/10" : "border-border"}`}>
                      <span className="flex">{p.colors.map((c, i) => <span key={i} className="h-5 w-5 rounded-full ring-2 ring-card" style={{ background: c, marginLeft: i ? -6 : 0 }} />)}</span>
                      <span className="text-sm font-semibold">{p.name}</span>
                      <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">{p.blurb}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {BAND_KEYS.map((k) => (
                    <label key={k} className="flex items-center gap-2 rounded-lg border border-border p-2 text-xs">
                      <input type="color" value={settings[k].color} onChange={(e) => setBand(k, { color: e.target.value })} data-testid={`input-color-${k}`} className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                      <span className="font-semibold">{k}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium">Blend</span>
                  <div className="flex rounded-full border border-border p-0.5 text-xs font-semibold">
                    {([["screen", "Screen"], ["lighter", "Additive"]] as const).map(([v, l]) => (
                      <button key={v} onClick={() => setSettings((s) => ({ ...s, blendMode: v }))} data-testid={`button-blend-${v}`} className={`rounded-full px-3 py-1 ${settings.blendMode === v ? "bg-secondary text-foreground" : "text-muted-foreground"}`}>{l}</button>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <Range label="Smooth / denoise" value={settings.smoothing} min={0} max={4} step={0.5} color="hsl(176 88% 52%)" onChange={(v) => setSettings((s) => ({ ...s, smoothing: v }))} testId="input-smoothing" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button onClick={() => setSettings(rawSettings(target))} data-testid="button-reset-all" className="flex items-center justify-center gap-1.5 rounded-full border border-border py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><RotateCcw className="h-3.5 w-3.5" /> Reset to raw</button>
                  <button onClick={() => setSettings(defaultSettings(target))} data-testid="button-load-nasa-preset" className="flex items-center justify-center gap-1.5 rounded-full border border-border py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><Sparkles className="h-3.5 w-3.5" /> NASA preset</button>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>

      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} target={target} settings={settings} palette={palette} onSaved={() => {
        qc.invalidateQueries({ queryKey: getListCreationsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetLabStatsQueryKey() });
      }} />
    </div>
  );
}


function MissionPanel({ target, settings, onApplyRaw, onApplyDefault, onCompare, onSettings, onHotspots, qcInvalidate }: {
  target: CosmicTarget; settings: LabSettings; onApplyRaw: () => void; onApplyDefault: () => void; onCompare: () => void; onSettings: (fn: (s: LabSettings) => LabSettings) => void; onHotspots: () => void; qcInvalidate: () => void;
}) {
  const steps = target.missionSteps;
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [name, setName] = useState(getExplorerName());
  const [done, setDone] = useState(false);
  const record = useRecordMissionCompletion();
  const { toast } = useToast();
  const inQuiz = step >= steps.length;
  const q = target.quizQuestion;
  const correct = checked && choice === q.correctIndex;

  // Detect live whether the explorer performed the current step themselves
  const stepAchieved = (() => {
    if (step === 0) return settings.medium.visible || settings.high.visible;
    if (step === 1) {
      return BAND_KEYS.some((k) => settings[k].gamma >= 1.05 || settings[k].whitePoint <= 240);
    }
    if (step === 2) return settings.smoothing > 0;
    if (step === 3) return settings.colorizeEnabled;
    return false;
  })();

  const actionFor = (i: number) => {
    if (i === 0) return { label: "Hint: Turn on all 3 raw bands", run: () => onSettings((s) => ({ ...s, low: { ...s.low, visible: true }, medium: { ...s.medium, visible: true }, high: { ...s.high, visible: true } })) };
    if (i === 1) return { label: "Hint: Try suggested levels", run: () => onSettings((s) => { const d = defaultSettings(target); return { ...s, low: { ...s.low, visible: true, blackPoint: d.low.blackPoint, gamma: d.low.gamma, whitePoint: d.low.whitePoint }, medium: { ...s.medium, visible: true, blackPoint: d.medium.blackPoint, gamma: d.medium.gamma, whitePoint: d.medium.whitePoint }, high: { ...s.high, visible: true, blackPoint: d.high.blackPoint, gamma: d.high.gamma, whitePoint: d.high.whitePoint } }; }) };
    if (i === 2) return { label: "Hint: Try smoothing at 1.5", run: () => onSettings((s) => ({ ...s, smoothing: 1.5 })) };
    if (i === 3) return { label: "Hint: Enable NASA Classic colors", run: () => onSettings((s) => ({ ...s, colorizeEnabled: true, low: { ...s.low, visible: true, color: target.bands.low.defaultColor }, medium: { ...s.medium, visible: true, color: target.bands.medium.defaultColor }, high: { ...s.high, visible: true, color: target.bands.high.defaultColor } })) };
    if (i === 4) return { label: "Compare with NASA & show hotspots", run: () => { onCompare(); onHotspots(); } };
    return null;
  };
  const act = !inQuiz ? actionFor(step) : null;
  void onApplyRaw;
  void onApplyDefault;

  const submit = () => {
    setChecked(true);
    if (choice !== q.correctIndex) return;
    const explorer = name.trim() || "Explorer";
    setExplorerName(explorer);
    markTargetCompleted(target.slug);
    record.mutate({ data: { targetSlug: target.slug, explorerName: explorer, quizPassed: true } }, {
      onSuccess: () => { setDone(true); qcInvalidate(); toast({ title: "Mission complete", description: `${target.name} added to your logbook.` }); },
      onError: () => { setDone(true); toast({ title: "Mission complete", description: `${target.name} unlocked in your logbook.` }); },
    });
  };

  return (
    <div className="panel p-5 rise">
      <div className="flex items-center justify-between">
        <p className="tick-label">Guided mission / {target.name}</p>
        <span className="font-mono text-xs text-primary">{Math.min(step, steps.length)}/{steps.length}</span>
      </div>
      <div className="mt-3 flex gap-1">
        {[...steps, null].map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < step ? "bg-primary" : i === step ? "bg-primary/50" : "bg-secondary"}`} />)}
      </div>

      {!inQuiz ? (
        <div key={step} className="rise mt-5">
          <p className="font-mono text-xs text-accent">STEP {steps[step].stepNumber}</p>
          <h3 className="mt-1 font-display text-2xl font-bold">{steps[step].title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{steps[step].tip}</p>
          <p className="mt-3 rounded-lg border border-dashed border-border p-3 text-sm"><span className="font-semibold text-primary">Your task: </span>{steps[step].targetAction}</p>
          {stepAchieved && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> Nice! You tried it — ready for the next step.
            </div>
          )}
          {act && !stepAchieved && <button onClick={act.run} data-testid="button-mission-action" className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-border py-2 text-xs font-semibold text-muted-foreground hover:border-accent/60 hover:text-accent"><Sparkles className="h-3.5 w-3.5" /> {act.label}</button>}
          <div className="mt-4 flex gap-2">
            {step > 0 && <button onClick={() => setStep(step - 1)} data-testid="button-mission-back" className="rounded-full border border-border px-4 py-2.5 text-sm">Back</button>}
            <button onClick={() => setStep(step + 1)} data-testid="button-mission-next" className="flex flex-1 items-center justify-center gap-1 rounded-full bg-primary py-2.5 font-bold text-primary-foreground">{step === steps.length - 1 ? "Take discovery quiz" : "Next step"} <ChevronRight className="h-4 w-4" /></button>
          </div>
          <ol className="mt-5 space-y-1">
            {steps.map((s, i) => (
              <li key={s.stepNumber}><button onClick={() => setStep(i)} data-testid={`button-step-${i}`} className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm ${i === step ? "bg-secondary" : "text-muted-foreground"}`}>
                {i < step ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <span className="flex h-4 w-4 items-center justify-center rounded-full border border-border text-[9px]">{i + 1}</span>}{s.title}
              </button></li>
            ))}
          </ol>
        </div>
      ) : done ? (
        <div className="rise mt-6 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 ring-2 ring-primary"><Trophy className="h-9 w-9 text-primary" /></div>
          <h3 className="mt-4 font-display text-3xl font-extrabold">Mission complete.</h3>
          <p className="mt-2 text-sm text-muted-foreground">Nice work, {name || "Explorer"}. You just did what Chandra scientists do every day.</p>
          <div className="mt-5 flex flex-col gap-2">
            <Link href="/" data-testid="link-mission-hub" className="rounded-full bg-primary py-2.5 font-bold text-primary-foreground">See your badges</Link>
            <button onClick={() => { setStep(0); setDone(false); setChecked(false); setChoice(null); }} data-testid="button-mission-restart" className="rounded-full border border-border py-2.5 text-sm">Run it again</button>
          </div>
        </div>
      ) : (
        <div className="rise mt-5">
          <p className="font-mono text-xs text-accent">DISCOVERY QUIZ</p>
          <h3 className="mt-1 font-display text-xl font-bold">{q.prompt}</h3>
          <div className="mt-3 space-y-2">
            {q.options.map((o, i) => {
              const state = checked ? (i === q.correctIndex ? "right" : i === choice ? "wrong" : "") : "";
              return (
                <button key={i} onClick={() => { setChoice(i); setChecked(false); }} data-testid={`button-quiz-option-${i}`}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition-all ${state === "right" ? "border-accent bg-accent/15" : state === "wrong" ? "border-destructive bg-destructive/10" : choice === i ? "border-primary bg-primary/10" : "border-border hover:border-foreground/30"}`}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current font-mono text-xs">{String.fromCharCode(65 + i)}</span>{o}
                  {state === "right" && <CheckCircle2 className="ml-auto h-4 w-4 text-accent" />}{state === "wrong" && <XCircle className="ml-auto h-4 w-4 text-destructive" />}
                </button>
              );
            })}
          </div>
          {checked && <p className={`rise mt-3 rounded-lg p-3 text-sm ${correct ? "bg-accent/10" : "bg-destructive/10"}`}>{correct ? q.explanation : "Not quite. Look at the hotspots and try another answer."}</p>}
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your explorer name" maxLength={60} data-testid="input-mission-name" className="mt-4 w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary" />
          <button onClick={submit} disabled={choice === null || record.isPending} data-testid="button-quiz-submit" className="mt-3 w-full rounded-full bg-primary py-2.5 font-bold text-primary-foreground disabled:opacity-40">{record.isPending ? "Recording..." : "Check answer"}</button>
        </div>
      )}
    </div>
  );
}

function SaveDialog({ open, onOpenChange, target, settings, palette, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; target: CosmicTarget; settings: LabSettings; palette: string; onSaved: () => void }) {
  const create = useCreateCreation();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [explorer, setExplorer] = useState(getExplorerName());
  const [hypothesis, setHypothesis] = useState("");
  const [observations, setObservations] = useState("");
  const [paletteName, setPaletteName] = useState(palette);
  useEffect(() => { if (open) setPaletteName(palette); }, [open, palette]);
  const valid = title.trim().length > 0 && explorer.trim().length > 0 && paletteName.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    setExplorerName(explorer.trim());
    create.mutate({ data: { targetSlug: target.slug, title: title.trim(), explorerName: explorer.trim(), hypothesis: hypothesis.trim() || null, observations: observations.trim() || null, paletteName: paletteName.trim(), settings } }, {
      onSuccess: (c) => { incrementMyCreations(); onSaved(); onOpenChange(false); setTitle(""); setHypothesis(""); setObservations(""); toast({ title: "Saved to the gallery", description: `"${c.title}" is now on display.` }); },
      onError: () => toast({ title: "Save failed", description: "Check your connection and try again.", variant: "destructive" }),
    });
  };
  const field = "mt-1 w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none transition-colors focus:border-primary";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-border bg-card">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Lab notebook entry</DialogTitle>
          <DialogDescription>Real astronomers write down what they expected and what they saw. Your settings for {target.name} will be saved exactly.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <label className="block text-sm font-medium">Image title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="The Ghost Ring of Cas A" data-testid="input-title" className={field} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">Explorer name<input value={explorer} onChange={(e) => setExplorer(e.target.value)} maxLength={60} placeholder="Nova" data-testid="input-explorer" className={field} /></label>
            <label className="block text-sm font-medium">Palette<input value={paletteName} onChange={(e) => setPaletteName(e.target.value)} data-testid="input-palette" className={field} /></label>
          </div>
          <label className="block text-sm font-medium">Hypothesis <span className="text-muted-foreground">(what did you expect?)</span><textarea value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} rows={2} data-testid="input-hypothesis" className={field} placeholder="I think the blue parts are the hottest gas..." /></label>
          <label className="block text-sm font-medium">Observations <span className="text-muted-foreground">(what did you see?)</span><textarea value={observations} onChange={(e) => setObservations(e.target.value)} rows={3} data-testid="input-observations" className={field} placeholder="A bright blue ring showed up when I raised the white point..." /></label>
        </div>
        <button onClick={submit} disabled={!valid || create.isPending} data-testid="button-save-creation" className="mt-2 w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-40">{create.isPending ? "Saving..." : "Save to gallery"}</button>
      </DialogContent>
    </Dialog>
  );
}
