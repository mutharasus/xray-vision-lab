import { useEffect, useRef, type ComponentType } from 'react';
import { VideoCanvas, type VideoAspectRatio, useVideoPlayer, VideoPausedContext } from '@/lib/video';
import { AnimatePresence } from 'framer-motion';
import { OpenScene } from './scenes/OpenScene';
import { BandsScene } from './scenes/BandsScene';
import { TuneScene } from './scenes/TuneScene';
import { CompareScene } from './scenes/CompareScene';
import { GalleryScene } from './scenes/GalleryScene';
import { EndScene } from './scenes/EndScene';

export const SCENE_DURATIONS = { open: 4050, bands: 6200, tune: 6000, compare: 4800, gallery: 5000, end: 3950 };
const VIDEO_ASPECT_RATIO: VideoAspectRatio = '16:9';
const SCENE_COMPONENTS: Record<string, ComponentType> = { open: OpenScene, bands: BandsScene, tune: TuneScene, compare: CompareScene, gallery: GalleryScene, end: EndScene };
const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {}; let c = 0;
  for (const [k, ms] of Object.entries(SCENE_DURATIONS)) { out[k] = c / 1000; c += ms; }
  return out;
})();
const AUDIO_SEEK_EPSILON_SEC = 0.18;

export default function VideoTemplate({ durations = SCENE_DURATIONS, loop = true, paused = false, muted = false, onSceneChange }: {
  durations?: Record<string, number>; loop?: boolean; paused?: boolean; muted?: boolean; onSceneChange?: (k: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop, paused });
  useEffect(() => { onSceneChange?.(currentSceneKey); }, [currentSceneKey, onSceneChange]);
  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSceneKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const audio = audioRef.current; if (!audio) return;
    audio.volume = 0.45;
    if (paused) { audio.pause(); return; }
    if (lastSceneKeyRef.current !== currentSceneKey) {
      lastSceneKeyRef.current = currentSceneKey;
      const t = SCENE_START_SEC[baseSceneKey] ?? 0;
      if (Math.abs(audio.currentTime - t) > AUDIO_SEEK_EPSILON_SEC) audio.currentTime = t;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted, paused]);

  return (
    <VideoPausedContext.Provider value={paused}>
      <VideoCanvas aspectRatio={VIDEO_ASPECT_RATIO} className="grain" style={{ background: 'radial-gradient(70vw 50vh at 85% -10%, #f8c83a14, transparent 60%), radial-gradient(60vw 60vh at -10% 40%, #2ee8dc10, transparent 60%), #070915' }}>
        <AnimatePresence mode="popLayout">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
        <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`} preload="auto" autoPlay muted={muted} />
      </VideoCanvas>
    </VideoPausedContext.Provider>
  );
}
