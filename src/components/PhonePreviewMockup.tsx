import { Lock, Maximize2, Pause, Play, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import { LiveWallpaperCanvas, PreviewMode } from './LiveWallpaperCanvas';

interface PhonePreviewMockupProps {
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  cycleTrigger: number;
  onRestartCycle: () => void;
  onOpenFullscreen: () => void;
  phaseInfo: { phrase: string; progress: number; scaleLabel: string };
  onPhaseChange: (info: { phrase: string; progress: number; scaleLabel: string }) => void;
}

export function PhonePreviewMockup({
  mode,
  onModeChange,
  isPlaying,
  onTogglePlay,
  cycleTrigger,
  onRestartCycle,
  onOpenFullscreen,
  phaseInfo,
  onPhaseChange,
}: PhonePreviewMockupProps) {
  return (
    <div className="flex flex-col items-center gap-5">
      {/* Mode Selector Bar */}
      <div
        className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/90 p-1"
        role="tablist"
        aria-label="وضع معاينة الهاتف"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'home'}
          onClick={() => onModeChange('home')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            mode === 'home'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>الشاشة الرئيسية</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'lock'}
          onClick={() => onModeChange('lock')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            mode === 'lock'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>شاشة القفل</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'clean'}
          onClick={() => onModeChange('clean')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            mode === 'clean'
              ? 'bg-zinc-800 text-zinc-100'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>خلفية صافية</span>
        </button>
      </div>

      {/* Android Smartphone Hardware Frame */}
      <div className="relative w-[300px] sm:w-[324px] aspect-[9/19.2] rounded-[42px] border-[3px] border-zinc-700/80 bg-zinc-950 p-2.5 shadow-2xl shadow-black/80">
        {/* Speaker / Front Camera Cutout */}
        <div className="pointer-events-none absolute top-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-zinc-900 ring-1 ring-zinc-700/60" />
        </div>

        {/* Full-Screen Live Wallpaper Viewport */}
        <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-black">
          <LiveWallpaperCanvas
            mode={mode}
            isPlaying={isPlaying}
            cycleTrigger={cycleTrigger}
            onPhaseChange={onPhaseChange}
          />

          {/* Status Bar Overlay (Home & Lock) */}
          {mode !== 'clean' && (
            <div
              dir="ltr"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-2.5 text-[10px] font-medium text-zinc-300/80 tabular-nums"
            >
              <span>09:40</span>
              <div className="flex items-center gap-1.5">
                <span>5G</span>
                <span className="inline-block h-2 w-4 rounded-[2px] border border-zinc-300/70 p-[1px]">
                  <span className="block h-full w-3/4 bg-zinc-300/80" />
                </span>
              </div>
            </div>
          )}

          {/* Lock Screen UI Overlay (Positioned cleanly below upper phrase & above bottom-left signature) */}
          {mode === 'lock' && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-5 pt-10 pb-14">
              <div className="mt-1 flex flex-col items-center text-center">
                <Lock className="mb-1 h-3.5 w-3.5 text-zinc-400/75" aria-hidden="true" />
              </div>

              <div className="mb-6 flex flex-col items-center gap-3">
                <div dir="ltr" className="text-4xl font-semibold tracking-tight text-zinc-200/85 tabular-nums">
                  09:40
                </div>
                <div className="text-xs text-zinc-400/85">الخميس، 3 ديسمبر</div>
                <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700/60 bg-zinc-900/40">
                  <div className="h-5 w-4 rounded-full border border-zinc-400/50" />
                </div>
              </div>
            </div>
          )}

          {/* Home Screen App Icons Overlay (Positioned cleanly in lower-middle area, keeping upper-center & bottom-left unobstructed) */}
          {mode === 'home' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-14 z-10 px-5">
              <div className="grid grid-cols-4 gap-3.5">
                {['الهاتف', 'الرسائل', 'المتصفح', 'الإعدادات'].map((label) => (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <div className="h-10 w-10 rounded-xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-sm" />
                    <span className="text-[10px] text-zinc-300/75">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Gesture Bar */}
          {mode !== 'clean' && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 h-1 w-24 -translate-x-1/2 rounded-full bg-zinc-400/40" />
          )}
        </div>
      </div>

      {/* Live Cycle Telemetry & Transport Controls */}
      <div className="flex w-full max-w-[360px] flex-col gap-3 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-3.5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <span>العبارة الحالية:</span>
            <span className="font-arabic font-bold text-red-500">{phaseInfo.phrase}</span>
          </div>
          <span className="font-mono text-zinc-300 tabular-nums" dir="ltr">
            Scale {phaseInfo.scaleLabel}
          </span>
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-red-600 transition-[width] duration-75"
            style={{ width: `${Math.round(phaseInfo.progress * 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-700 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تشغيل</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onRestartCycle}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة الدورة</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenFullscreen}
            className="flex items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-400 whitespace-nowrap shrink-0 transition-colors hover:bg-red-950/80 hover:text-red-300 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ملء الشاشة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
