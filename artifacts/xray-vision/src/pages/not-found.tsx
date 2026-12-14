import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <div className="relative mb-8 h-40 w-40">
        <div className="absolute inset-0 rounded-full border border-dashed border-primary/40 spin-slow" />
        <div className="absolute inset-8 rounded-full" style={{ background: "radial-gradient(circle, transparent 35%, #ff3fa455 36%, transparent 70%)" }} />
        <div className="absolute inset-[4.4rem] rounded-full bg-background ring-2 ring-primary/70" />
      </div>
      <p className="tick-label">Error 404 / event horizon</p>
      <h1 className="mt-3 font-display text-5xl font-extrabold">This page fell into a black hole.</h1>
      <p className="mt-4 text-muted-foreground">Not even X-rays escape from here. Head back to mission control and pick a new target.</p>
      <Link href="/" data-testid="link-home" className="mt-8 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
        Return to Mission Hub
      </Link>
    </div>
  );
}
