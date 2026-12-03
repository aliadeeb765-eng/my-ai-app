import { useEffect, useRef } from 'react';

export type PreviewMode = 'lock' | 'home' | 'clean';

interface LiveWallpaperCanvasProps {
  mode: PreviewMode;
  isPlaying: boolean;
  cycleTrigger: number;
  isFullscreen?: boolean;
  onPhaseChange?: (info: { phrase: string; progress: number; scaleLabel: string }) => void;
}

const PHRASES = ['الحمدلله', 'لئن شكرتم لازيدنكم'] as const;
const SIGNATURE = 'اعداد علي الاديب';
const PHRASE_DURATION_MS = 4200;

export function LiveWallpaperCanvas({
  mode,
  isPlaying,
  cycleTrigger,
  isFullscreen = false,
  onPhaseChange,
}: LiveWallpaperCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startTimeRef = useRef<number>(performance.now());
  const pausedElapsedRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const modeRef = useRef<PreviewMode>(mode);
  const onPhaseChangeRef = useRef(onPhaseChange);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    if (isPlaying && !isPlayingRef.current) {
      startTimeRef.current = performance.now() - pausedElapsedRef.current;
    } else if (!isPlaying && isPlayingRef.current) {
      pausedElapsedRef.current = performance.now() - startTimeRef.current;
    }
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    startTimeRef.current = performance.now();
    pausedElapsedRef.current = 0;
  }, [cycleTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let lastReportTime = 0;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const targetWidth = Math.max(1, Math.floor(rect.width * dpr));
      const targetHeight = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
    };

    const observer = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    resizeCanvas();

    const render = (now: number) => {
      resizeCanvas();
      const width = canvas.width;
      const height = canvas.height;

      const elapsed = isPlayingRef.current
        ? now - startTimeRef.current
        : pausedElapsedRef.current;

      const totalCycle = PHRASE_DURATION_MS * PHRASES.length;
      const cyclePos = ((elapsed % totalCycle) + totalCycle) % totalCycle;
      const phraseIndex = Math.min(PHRASES.length - 1, Math.floor(cyclePos / PHRASE_DURATION_MS));
      const phrase = PHRASES[phraseIndex];
      const progress = Math.min(1, Math.max(0, (cyclePos % PHRASE_DURATION_MS) / PHRASE_DURATION_MS));

      // Full-screen black background (zero external image)
      ctx.save();
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Compute responsive min and max text sizes matching Kotlin WallpaperService
      const minSize = Math.min(Math.max(width * 0.036, 13), 48);
      const refMax = phrase.length <= 10 ? width * 0.175 : width * 0.115;

      ctx.font = `700 ${refMax}px "Noto Naskh Arabic", system-ui, sans-serif`;
      const measured = Math.max(1, ctx.measureText(phrase).width);
      const maxAllowedWidth = width * 0.88;
      const maxSize = Math.max(
        minSize * 2.2,
        measured > maxAllowedWidth ? refMax * (maxAllowedWidth / measured) : refMax
      );

      const scaleEase = 1 - Math.pow(1 - progress, 1.65);
      const currentSize = minSize + (maxSize - minSize) * scaleEase;

      let alpha = 1;
      if (progress < 0.08) {
        alpha = progress / 0.08;
      } else if (progress > 0.72) {
        alpha = 1 - Math.pow((progress - 0.72) / 0.28, 1.4);
      }
      alpha = Math.min(1, Math.max(0, alpha));

      if (alpha > 0.005) {
        const centerX = width / 2;
        const upperY = height * 0.23;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        ctx.font = `700 ${currentSize}px "Noto Naskh Arabic", system-ui, sans-serif`;

        // Outer wide red glow pass
        ctx.save();
        ctx.globalAlpha = alpha * 0.52;
        ctx.fillStyle = '#FF0000';
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = Math.min(Math.max(currentSize * 0.48, 12), 54);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillText(phrase, centerX, upperY);
        ctx.restore();

        // Inner crisp #FF0000 pass with focused red glow
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FF0000';
        ctx.shadowColor = 'rgba(255, 25, 25, 0.95)';
        ctx.shadowBlur = Math.min(Math.max(currentSize * 0.22, 6), 24);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fillText(phrase, centerX, upperY);
        ctx.restore();
      }

      // Bottom-left corner signature: "اعداد علي الاديب"
      const sigSize = Math.min(Math.max(width * 0.036, 13), 42);
      const sigX = width * 0.055;
      const sigY = height - height * 0.065;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.direction = 'rtl';
      ctx.font = `700 ${sigSize}px "Noto Naskh Arabic", system-ui, sans-serif`;

      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#FF0000';
      ctx.shadowColor = '#FF0000';
      ctx.shadowBlur = 20;
      ctx.fillText(SIGNATURE, sigX, sigY);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FF0000';
      ctx.shadowColor = 'rgba(255, 25, 25, 0.95)';
      ctx.shadowBlur = 10;
      ctx.fillText(SIGNATURE, sigX, sigY);
      ctx.restore();

      ctx.restore();

      if (onPhaseChangeRef.current && now - lastReportTime > 90) {
        lastReportTime = now;
        const pct = Math.round(scaleEase * 100);
        onPhaseChangeRef.current({
          phrase,
          progress,
          scaleLabel: `${pct}%`,
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${isFullscreen ? 'fixed inset-0' : ''}`}
      aria-label="معاينة حية لخلفية الحمدلله المتحركة"
    />
  );
}
