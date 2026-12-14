import { useEffect, useRef, useState } from "react";
import type { CosmicTarget, LabSettings } from "@workspace/api-client-react";
import { loadBands, renderToCanvas } from "@/lib/xray";

export function CreationCanvas({ target, settings, className = "" }: { target?: CosmicTarget; settings: LabSettings; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const settingsJson = JSON.stringify(settings);

  useEffect(() => {
    if (!target) return;
    let alive = true;
    setState("loading");
    loadBands(target, 320)
      .then((data) => {
        if (!alive || !ref.current) return;
        renderToCanvas(ref.current, data, JSON.parse(settingsJson) as LabSettings);
        setState("ready");
      })
      .catch(() => alive && setState("error"));
    return () => { alive = false; };
  }, [target, settingsJson]);

  return (
    <div className={`relative overflow-hidden bg-[#03040a] ${className}`}>
      <canvas ref={ref} className={`h-full w-full object-cover transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      {state === "loading" && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-secondary to-background" />}
      {state === "error" && <div className="absolute inset-0 flex items-center justify-center tick-label">Signal lost</div>}
    </div>
  );
}
