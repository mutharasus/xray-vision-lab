import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  Telescope,
  FlaskConical,
  Rainbow,
  GalleryHorizontalEnd,
  Info,
  ExternalLink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const NAV = [
  { href: "/", label: "Mission Hub", icon: Telescope, match: (l: string) => l === "/" },
  { href: "/lab", label: "X-Ray Lab", icon: FlaskConical, match: (l: string) => l.startsWith("/lab") },
  { href: "/spectrum", label: "Spectrum", icon: Rainbow, match: (l: string) => l.startsWith("/spectrum") },
  { href: "/gallery", label: "Gallery", icon: GalleryHorizontalEnd, match: (l: string) => l.startsWith("/gallery") },
];

const DATASET_CREDITS = [
  {
    name: "Cassiopeia A",
    credit: "NASA/CXC/SAO/D.Patnaude et al.",
    url: "https://chandra.harvard.edu/photo/2009/casa/",
  },
  {
    name: "Orion Nebula",
    credit: "NASA/CXC/Penn State/E.Feigelson & K.Getman et al.",
    url: "https://chandra.harvard.edu/photo/2005/orion/",
  },
  {
    name: "Centaurus A",
    credit: "NASA/CXC/CfA/R.Kraft et al.",
    url: "https://chandra.harvard.edu/photo/2008/cena/",
  },
  {
    name: "Tarantula Nebula (30 Doradus)",
    credit: "NASA/CXC/Penn State/L.Townsley et al.",
    url: "https://chandra.harvard.edu/photo/2008/30dor/",
  },
  {
    name: "PSR B1509-58 (Cosmic Hand)",
    credit: "NASA/CXC/SAO/P.Slane et al.",
    url: "https://chandra.harvard.edu/photo/2009/b1509/",
  },
];

export function Logo() {
  return (
    <span className="relative inline-flex h-9 w-9 items-center justify-center">
      <span className="absolute inset-0 rounded-full border border-primary/50 spin-slow" style={{ borderStyle: "dashed" }} />
      <span className="h-3.5 w-3.5 rounded-full" style={{ background: "radial-gradient(circle, #fff6d6 0%, #ffc93c 40%, #ff3fa4 75%, transparent 76%)" }} />
    </span>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [creditsOpen, setCreditsOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center gap-4 px-4 py-3 md:px-8">
          <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
            <Logo />
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold">X-Ray Vision Lab</span>
              <span className="tick-label !text-[9px]">Chandra data workbench</span>
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1 overflow-x-auto">
            {NAV.map((n) => {
              const active = n.match(location);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`group relative flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{n.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border/60 px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="leading-relaxed">
              Inspired by{" "}
              <a
                href="https://www.sciencebuddies.org/science-fair-projects/project-ideas/Astro_p040/astronomy/x-ray-vision-seeing-into-space"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary"
              >
                "X-Ray Vision: Seeing Into Space"
              </a>{" "}
              by Ben Finio, PhD (Science Buddies). Raw X-ray FITS data and reference images from{" "}
              <a
                href="https://chandra.harvard.edu/photo/openFITS/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary"
              >
                NASA / CXC / SAO Chandra X-ray Observatory OpenFITS
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              data-testid="button-open-credits"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              <Info className="h-3.5 w-3.5 text-accent" />
              Credits & Attribution
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground/80">
            Independent educational app — not affiliated with or endorsed by Science Buddies, NASA, the Smithsonian Astrophysical Observatory (SAO), or the Smithsonian Institution.
          </p>
        </div>
      </footer>

      <Dialog open={creditsOpen} onOpenChange={setCreditsOpen}>
        <DialogContent className="max-w-xl border-border bg-card text-card-foreground">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-bold">
              Credits & Attribution
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Sources, scientific data credits, and educational acknowledgements for X-Ray Vision Lab.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-5 text-sm">
            <div className="rounded-xl border border-border bg-secondary/40 p-4">
              <p className="tick-label text-accent">Educational Project Inspiration</p>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                This interactive lab adapts the astronomy activity{" "}
                <a
                  href="https://www.sciencebuddies.org/science-fair-projects/project-ideas/Astro_p040/astronomy/x-ray-vision-seeing-into-space"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary"
                >
                  X-Ray Vision: Seeing Into Space <ExternalLink className="h-3 w-3" />
                </a>{" "}
                by <span className="font-medium text-foreground">Ben Finio, PhD</span> on Science Buddies, along with the{" "}
                <a
                  href="https://chandra.harvard.edu/photo/openFITS/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary"
                >
                  NASA Chandra OpenFITS Tutorial <ExternalLink className="h-3 w-3" />
                </a>
                .
              </p>
            </div>

            <div>
              <p className="tick-label text-accent">NASA Chandra X-Ray Datasets & Reference Images</p>
              <ul className="mt-2 space-y-2">
                {DATASET_CREDITS.map((item) => (
                  <li
                    key={item.name}
                    className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-border/70 bg-background/50 px-3 py-2"
                  >
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary"
                    >
                      {item.name} <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </a>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {item.credit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Chandra materials are produced for NASA at the Smithsonian Astrophysical Observatory (SAO) under contract NAS8-03060 and used in accordance with the{" "}
              <a
                href="https://chandra.harvard.edu/photo/image_use.html"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border underline-offset-4 hover:text-foreground"
              >
                Chandra Image Use Policy
              </a>
              . Availability of NASA/CXC/SAO public materials does not imply endorsement by NASA, SAO, the Smithsonian Institution, or Science Buddies.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
