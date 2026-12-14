import { Link } from "wouter";
import { useGetLabStats, useListTargets, getGetLabStatsQueryKey, getListTargetsQueryKey } from "@workspace/api-client-react";
import { ArrowUpRight, Award, CheckCircle2, Lock, RefreshCw } from "lucide-react";
import { assetUrl, getCompletedTargets } from "@/lib/xray";

const BADGE_SLOTS = ["First Light", "Supernova Sleuth", "Chandra Explorer", "Master Astro-Imager", "Star Gazer Favorite", "Full Survey"];

export default function Home() {
  const targets = useListTargets({ query: { queryKey: getListTargetsQueryKey() } });
  const stats = useGetLabStats({ query: { queryKey: getGetLabStatsQueryKey() } });
  const s = stats.data;
  const completedSlugs = getCompletedTargets();
  const targetCount = targets.data?.length ?? s?.targetsCount ?? 6;
  const earned = [
    ...((s?.totalCreations ?? 0) >= 1 ? ["First Light"] : []),
    ...(completedSlugs.includes("cas-a") ? ["Supernova Sleuth"] : []),
    ...(completedSlugs.length >= 3 ? ["Chandra Explorer"] : []),
    ...(completedSlugs.length >= targetCount ? ["Master Astro-Imager"] : []),
    ...((s?.totalLikes ?? 0) >= 5 ? ["Star Gazer Favorite"] : []),
  ];
  const badges = Array.from(new Set([...earned, ...BADGE_SLOTS])).slice(0, Math.max(6, earned.length));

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
              ["Images made", s?.totalCreations],
              ["Stars given", s?.totalLikes],
              ["Missions done", `${completedSlugs.length}/${targetCount}`],
              ["Top palette", s?.topPalette],
            ].map(([label, val]) => (
              <div key={label as string} className="rounded-xl bg-secondary/60 p-3">
                <p className="tick-label">{label}</p>
                {stats.isLoading ? <div className="mt-2 h-7 w-16 animate-pulse rounded bg-muted" /> : (
                  <p data-testid={`text-stat-${String(label).toLowerCase().replace(/\s+/g, "-")}`} className="mt-1 truncate font-display text-2xl font-bold">{val ?? "--"}</p>
                )}
              </div>
            ))}
          </div>
          <p className="tick-label mt-5">Badges</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {badges.map((b) => {
              const on = earned.includes(b);
              return (
                <span key={b} data-testid={`badge-${b}`} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${on ? "border-primary/60 bg-primary/15 text-primary" : "border-border text-muted-foreground/60"}`}>
                  {on ? <Award className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />} {b}
                </span>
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
