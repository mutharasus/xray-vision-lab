import { Link } from "wouter";
import { useGetLabStats, useListTargets, getGetLabStatsQueryKey, getListTargetsQueryKey } from "@workspace/api-client-react";
import { ArrowUpRight, Award, CheckCircle2, Info, Lock, RefreshCw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { assetUrl, getCompletedTargets, getMyCreationsCount, getMyStarsGiven } from "@/lib/xray";

const BADGE_INFO: Array<{ name: string; description: string }> = [
  { name: "First Light", description: "Save your first custom X-ray image to the Explorer Gallery." },
  { name: "Star Gazer", description: "Give at least 3 stars to creations in the Explorer Gallery." },
  { name: "Supernova Sleuth", description: "Complete the Cassiopeia A guided mission and discovery quiz." },
  { name: "Chandra Explorer", description: "Complete at least 3 different guided missions." },
  { name: "Master Astro-Imager", description: "Complete all 6 cosmic guided missions." },
  { name: "Full Survey", description: "Complete all 6 missions and save at least one creation to the Gallery." },
];

export default function Home() {
  const targets = useListTargets({ query: { queryKey: getListTargetsQueryKey() } });
  const stats = useGetLabStats({ query: { queryKey: getGetLabStatsQueryKey() } });
  const s = stats.data;
  const completedSlugs = getCompletedTargets();
  const myCreations = getMyCreationsCount();
  const myStars = getMyStarsGiven();
  const targetCount = targets.data?.length ?? s?.targetsCount ?? 6;
  const earned = new Set<string>([
    ...(myCreations >= 1 ? ["First Light"] : []),
    ...(myStars >= 3 ? ["Star Gazer"] : []),
    ...(completedSlugs.includes("cas-a") ? ["Supernova Sleuth"] : []),
    ...(completedSlugs.length >= 3 ? ["Chandra Explorer"] : []),
    ...(completedSlugs.length >= targetCount ? ["Master Astro-Imager"] : []),
    ...(completedSlugs.length >= targetCount && myCreations >= 1 ? ["Full Survey"] : []),
  ]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-20 md:px-8">
      <section className="grid gap-10 pt-8 md:pt-12 lg:grid-cols-[1.25fr_1fr] lg:items-end">
        <div className="rise">
          <p className="tick-label flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-accent" /> Mission control is online</p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-extrabold leading-[1.02]">
            The sky is glowing.<br />
            <span className="text-primary">Your eyes</span> just can't see it.
          </h1>
          <p className="mt-5 max-w-xl text-base md:text-lg text-muted-foreground">
            NASA's Chandra telescope catches X-rays from exploding stars and black holes. The raw data looks almost black.
            Your job: drag the sliders, pick the colors, and pull the hidden universe out of the dark.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/lab/cas-a" data-testid="link-start-lab" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-bold text-primary-foreground transition-transform hover:-translate-y-0.5">
              Launch the lab <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link href="/spectrum" data-testid="link-spectrum" className="inline-flex items-center rounded-full border border-border px-6 py-3.5 font-semibold hover:bg-secondary">
              What is an X-ray anyway?
            </Link>
          </div>
        </div>

        <div className="panel rise p-5" style={{ animationDelay: ".12s" }}>
          <div className="flex items-center justify-between">
            <p className="tick-label">Explorer logbook</p>
            {stats.isError && (
              <button onClick={() => stats.refetch()} data-testid="button-retry-stats" className="flex items-center gap-1 text-xs text-primary"><RefreshCw className="h-3 w-3" /> Retry</button>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              {
                label: "Your images",
                val: myCreations,
                tip: "Custom X-ray images you have saved to the Gallery from this device.",
              },
              {
                label: "Stars given",
                val: myStars,
                tip: "Stars (likes) you have given to cosmic creations in the Explorer Gallery.",
              },
              {
                label: "Missions done",
                val: `${completedSlugs.length}/${targetCount}`,
                tip: "Guided missions and discovery quizzes you have completed across all 6 cosmic targets.",
              },
              {
                label: "Top palette",
                val: s?.topPalette ?? "NASA Classic",
                tip: "The most popular false-color palette across all community Gallery creations.",
              },
            ].map(({ label, val, tip }) => (
              <Tooltip key={label} delayDuration={150}>
                <TooltipTrigger asChild>
                  <div tabIndex={0} className="cursor-help rounded-xl bg-secondary/60 p-3 transition-colors hover:bg-secondary/80 focus:outline-none focus:ring-1 focus:ring-primary/60">
                    <p className="tick-label flex items-center justify-between gap-1">
                      <span>{label}</span>
                      <Info className="h-3 w-3 shrink-0 opacity-60" />
                    </p>
                    <p data-testid={`text-stat-${label.toLowerCase().replace(/\s+/g, "-")}`} className="mt-1 truncate font-display text-2xl font-bold">{val}</p>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[230px] border border-border bg-popover text-popover-foreground shadow-xl">
                  {tip}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
          <p className="tick-label mt-5">Badges <span className="font-normal opacity-60">· hover to see how to unlock</span></p>
          <div className="mt-2 flex flex-wrap gap-2">
            {BADGE_INFO.map(({ name: b, description }) => {
              const on = earned.has(b);
              return (
                <Tooltip key={b} delayDuration={150}>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      data-testid={`badge-${b}`}
                      className={`inline-flex cursor-help items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-1 focus:ring-primary/60 ${on ? "border-primary/60 bg-primary/15 text-primary" : "border-border text-muted-foreground/60 hover:border-border/80 hover:text-muted-foreground"}`}
                    >
                      {on ? <Award className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />} {b}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[230px] border border-border bg-popover text-popover-foreground shadow-xl">
                    <p className="font-semibold text-foreground">{b} {on ? "· Unlocked" : "· Locked"}</p>
                    <p className="mt-0.5 text-muted-foreground">{description}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="tick-label">Choose a target</p>
            <h2 className="mt-2 font-display text-4xl font-bold">Six real objects. Six sets of photons.</h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">Each target ships as three grayscale energy bands straight from the Chandra archive.</p>
        </div>

        {targets.isError ? (
          <div className="panel mt-8 flex flex-col items-center gap-3 p-10 text-center">
            <p className="font-display text-2xl">Lost contact with the telescope.</p>
            <button onClick={() => targets.refetch()} data-testid="button-retry-targets" className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Try again</button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {(targets.data ?? Array.from({ length: 6 }, () => null)).map((t, i) => {
              const big = i === 0;
              const span = big ? "lg:col-span-3 lg:row-span-2" : i < 3 ? "lg:col-span-3" : "lg:col-span-2";
              if (!t) return <div key={i} className={`h-72 animate-pulse rounded-2xl bg-secondary/60 ${span}`} />;
              const done = completedSlugs.includes(t.slug);
              return (
                <Link
                  key={t.slug}
                  href={`/lab/${t.slug}`}
                  data-testid={`card-target-${t.slug}`}
                  className={`group relative block overflow-hidden rounded-2xl border border-border bg-card rise ${span} ${big ? "min-h-[26rem]" : "min-h-[16rem]"}`}
                  style={{ animationDelay: `${0.05 * i}s` }}
                >
                  <img
                    src={assetUrl(done ? t.nasaImageUrl : t.bands.low.imageUrl)}
                    alt={done ? t.name : `Raw X-ray data of ${t.name}`}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105 ${done ? "opacity-85 group-hover:opacity-100" : "opacity-65 brightness-75 group-hover:opacity-90 group-hover:brightness-100"}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/45 to-transparent" />
                  <div className="relative flex h-full flex-col justify-end p-5">
                    <div className="mb-auto flex items-center justify-between gap-2">
                      <span className="rounded-full bg-background/70 px-3 py-1 font-mono text-[11px] uppercase tracking-widest backdrop-blur">{t.category}</span>
                      {done ? (
                        <span className="flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground"><CheckCircle2 className="h-3.5 w-3.5" /> Mission done</span>
                      ) : (
                        <span className="rounded-full border border-border/80 bg-background/75 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur">Raw data · Unsolved</span>
                      )}
                    </div>
                    <p className="tick-label">{t.constellation} / {t.distanceLightYears} / {t.difficulty}</p>
                    <h3 className={`mt-1 font-display font-extrabold ${big ? "text-5xl" : "text-3xl"}`}>{t.name}</h3>
                    <p className="text-sm text-primary">{t.subtitle}</p>
                    {big && <p className="mt-3 max-w-lg text-muted-foreground">{t.summary}</p>}
                    <p className="mt-2 font-mono text-[10px] text-muted-foreground/85">Credit: {t.nasaCredit}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold opacity-0 transition-all group-hover:opacity-100">Open in lab <ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
