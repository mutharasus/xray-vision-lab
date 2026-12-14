import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListCreations, useListTargets, useLikeCreation, useDeleteCreation,
  getListCreationsQueryKey, getListTargetsQueryKey, getGetLabStatsQueryKey,
} from "@workspace/api-client-react";
import { Star, Wand2, Trash2, NotebookPen } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { CreationCanvas } from "@/components/creation-canvas";
import { BAND_KEYS, incrementMyStarsGiven } from "@/lib/xray";

export default function Gallery() {
  const [filter, setFilter] = useState<string>("");
  const params = filter ? { targetSlug: filter } : undefined;
  const qc = useQueryClient();
  const { toast } = useToast();
  const targets = useListTargets({ query: { queryKey: getListTargetsQueryKey() } });
  const creations = useListCreations(params, { query: { queryKey: getListCreationsQueryKey(params) } });
  const like = useLikeCreation();
  const del = useDeleteCreation();
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [burst, setBurst] = useState<number | null>(null);
  const bySlug = useMemo(() => new Map((targets.data ?? []).map((t) => [t.slug, t])), [targets.data]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: getListCreationsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetLabStatsQueryKey() });
  };

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-20 pt-10 md:px-8">
      <p className="tick-label">Explorer gallery / lab notebook</p>
      <h1 className="mt-2 font-display text-5xl font-extrabold">Same photons. Wildly different universes.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Every picture below is re-rendered live from the real Chandra bands using the exact settings each explorer saved.</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {[{ slug: "", name: "All targets" }, ...(targets.data ?? [])].map((t) => (
          <button key={t.slug || "all"} onClick={() => setFilter(t.slug)} data-testid={`button-filter-${t.slug || "all"}`}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${filter === t.slug ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/60"}`}>
            {t.name}
          </button>
        ))}
      </div>

      {creations.isLoading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-secondary/60" />)}
        </div>
      ) : creations.isError ? (
        <div className="panel mt-8 p-10 text-center">
          <p className="font-display text-2xl">The gallery feed glitched.</p>
          <button onClick={() => creations.refetch()} data-testid="button-retry-gallery" className="mt-4 rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Retry</button>
        </div>
      ) : (creations.data ?? []).length === 0 ? (
        <div className="panel mt-8 flex flex-col items-center px-6 py-16 text-center">
          <div className="mb-6 flex gap-2">{["#ff3b2f", "#33f06a", "#3d7bff"].map((c) => <span key={c} className="h-10 w-10 rounded-full mix-blend-screen" style={{ background: c, marginLeft: -14 }} />)}</div>
          <p className="font-display text-3xl font-bold">No discoveries here yet.</p>
          <p className="mt-2 max-w-md text-muted-foreground">Open the lab, bring a nebula out of the dark, and save it. It will appear right here for every explorer to see.</p>
          <Link href={filter ? `/lab/${filter}` : "/lab"} data-testid="link-empty-lab" className="mt-6 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Make the first one</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {(creations.data ?? []).map((c, i) => (
            <article key={c.id} data-testid={`card-creation-${c.id}`} className="panel group overflow-hidden rise" style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}>
              <div className="relative">
                <CreationCanvas target={bySlug.get(c.targetSlug)} settings={c.settings} className="aspect-[4/3] w-full" />
                <div className="absolute left-3 top-3 flex gap-1">
                  {BAND_KEYS.filter((k) => c.settings[k].visible).map((k) => (
                    <span key={k} className="h-3 w-3 rounded-full ring-2 ring-background" style={{ background: c.settings.colorizeEnabled ? c.settings[k].color : "#ddd" }} />
                  ))}
                </div>
                <span className="absolute right-3 top-3 rounded-full bg-background/80 px-3 py-1 font-mono text-[11px] backdrop-blur">{c.paletteName}</span>
              </div>
              <div className="p-5">
                <p className="tick-label">{c.targetName} / {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</p>
                <h3 className="mt-1 font-display text-2xl font-bold" data-testid={`text-title-${c.id}`}>{c.title}</h3>
                <p className="text-sm text-primary">by {c.explorerName}</p>
                {(c.hypothesis || c.observations) && (
                  <div className="mt-4 space-y-2 rounded-xl border border-dashed border-border bg-background/40 p-3 text-sm">
                    <p className="tick-label flex items-center gap-1"><NotebookPen className="h-3 w-3" /> Lab notebook</p>
                    {c.hypothesis && <p><span className="font-semibold text-accent">Hypothesis: </span>{c.hypothesis}</p>}
                    {c.observations && <p><span className="font-semibold text-accent">Observed: </span>{c.observations}</p>}
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2">
                  <button
                    data-testid={`button-like-${c.id}`}
                    disabled={like.isPending}
                    onClick={() => { setBurst(c.id); setTimeout(() => setBurst(null), 600); like.mutate({ id: c.id }, { onSuccess: () => { incrementMyStarsGiven(); refresh(); } }); }}
                    className="relative flex items-center gap-1.5 rounded-full border border-primary/40 px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
                  >
                    {burst === c.id && <span className="pulse-ring absolute left-3 h-5 w-5 rounded-full border-2 border-primary" />}
                    <Star className={`h-4 w-4 transition-transform ${burst === c.id ? "scale-125 fill-primary" : ""}`} /> {c.likes}
                  </button>
                  <Link href={`/lab/${c.targetSlug}?remix=${c.id}`} data-testid={`link-remix-${c.id}`} className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-accent hover:text-accent">
                    <Wand2 className="h-4 w-4" /> Remix
                  </Link>
                  <button onClick={() => setPendingDelete(c.id)} data-testid={`button-delete-${c.id}`} className="ml-auto rounded-full p-2 text-muted-foreground hover:bg-destructive/15 hover:text-destructive" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <AlertDialog open={pendingDelete !== null} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Delete this discovery?</AlertDialogTitle>
            <AlertDialogDescription>The image and its lab notebook entry will be gone for good.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Keep it</AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pendingDelete === null) return;
                del.mutate({ id: pendingDelete }, {
                  onSuccess: () => { refresh(); toast({ title: "Creation deleted" }); },
                  onError: () => toast({ title: "Could not delete", variant: "destructive" }),
                });
                setPendingDelete(null);
              }}
            >Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
