import { useCallback, useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download, X } from 'lucide-react';
import { LiveWallpaperCanvas, PreviewMode } from './components/LiveWallpaperCanvas';
import { PhonePreviewMockup } from './components/PhonePreviewMockup';
import { ProjectCodeExplorer } from './components/ProjectCodeExplorer';
import { ANDROID_PROJECT_FILES } from './data/androidProjectFiles';

const SPECIFICATIONS = [
  { label: 'اللغة والتقنية', value: 'Kotlin · Android WallpaperService (Canvas)' },
  { label: 'نطاق العمل', value: 'الشاشة الرئيسية وشاشة القفل' },
  { label: 'العبارة الأولى (أعلى المنتصف)', value: 'الحمدلله — تكبير تدريجي ثم تلاشي' },
  { label: 'العبارة الثانية (أعلى المنتصف)', value: 'لئن شكرتم لازيدنكم — تكبير تدريجي ثم تلاشي' },
  { label: 'التوقيع (الزاوية اليسرى السفلية)', value: 'اعداد علي الاديب' },
  { label: 'اللون والتوهج', value: '#FF0000 مع هالة توهج حمراء وخط عربي واضح' },
  { label: 'الخلفية والمرفقات', value: 'كاملة الشاشة دون أي صورة خارجية مرفقة' },
];

export default function App() {
  const [mode, setMode] = useState<PreviewMode>('home');
  const [isPlaying, setIsPlaying] = useState(true);
  const [cycleTrigger, setCycleTrigger] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [phaseInfo, setPhaseInfo] = useState({
    phrase: 'الحمدلله',
    progress: 0,
    scaleLabel: '0%',
  });

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const handleDownloadZip = useCallback(async () => {
    if (isDownloadingZip) return;
    setIsDownloadingZip(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('AlhamdulillahLiveWallpaper');
      if (root) {
        for (const file of ANDROID_PROJECT_FILES) {
          root.file(file.path, file.content);
        }
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AlhamdulillahLiveWallpaper-Android.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloadingZip(false);
    }
  }, [isDownloadingZip]);

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-zinc-800/80 bg-[#09090B]/95">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#preview"
            className="text-base font-semibold tracking-tight text-zinc-100 whitespace-nowrap shrink-0"
          >
            خلفية الحمدلله الحية
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm text-zinc-400"
          >
            <a
              href="#preview"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-zinc-100"
            >
              المعاينة الحية
            </a>
            <a
              href="#files"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-zinc-100"
            >
              ملفات المشروع
            </a>
            <a
              href="#guide"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-zinc-100"
            >
              دليل التشغيل
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500 disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDownloadingZip ? 'جارٍ التحميل...' : 'تحميل المشروع ZIP'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-6">
        {/* Hero & Live Preview Workspace */}
        <section
          id="preview"
          className="grid grid-cols-1 items-start gap-12 py-12 lg:grid-cols-12 lg:py-16"
        >
          {/* Technical Summary & Specification Table */}
          <div className="flex flex-col gap-6 lg:col-span-6 lg:pt-4">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>Android Kotlin</span>
              <span aria-hidden="true">·</span>
              <span>WallpaperService</span>
              <span aria-hidden="true">·</span>
              <span>بدون صور خارجية</span>
            </div>

            <h1 className="max-w-xl text-3xl font-bold leading-snug tracking-tight text-zinc-50 sm:text-4xl [text-wrap:balance]">
              تطبيق خلفية حية لأندرويد للشاشة الرئيسية وشاشة القفل
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-400">
              مشروع أندرويد متكامل بلغة Kotlin يرسم الخلفية كاملة الشاشة عبر Canvas مباشرة بمعدل تحديث سلس، ويعرض في أعلى المنتصف عبارة «الحمدلله» بالتكبير التدريجي ثم التلاشي، تليها «لئن شكرتم لازيدنكم» في دورة متكررة، مع توقيع «اعداد علي الاديب» في الزاوية اليسرى السفلية باللون الأحمر وتوهج مضيء.
            </p>

            {/* Clean Hairline Specification List */}
            <div className="mt-2 rounded-xl border border-zinc-800/90 bg-zinc-950/60">
              <div className="border-b border-zinc-800/80 px-4 py-3 text-xs font-medium text-zinc-300">
                المواصفات البرمجية المطبقة
              </div>
              <dl className="divide-y divide-zinc-800/70">
                {SPECIFICATIONS.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-1 gap-1 px-4 py-3 text-xs sm:grid-cols-[190px_1fr] sm:items-center sm:gap-4"
                  >
                    <dt className="text-zinc-500">{item.label}</dt>
                    <dd className="font-medium text-zinc-200">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Interactive Live Smartphone Preview */}
          <div className="flex justify-center lg:col-span-6">
            <PhonePreviewMockup
              mode={mode}
              onModeChange={setMode}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              cycleTrigger={cycleTrigger}
              onRestartCycle={() => {
                setCycleTrigger((c) => c + 1);
                setIsPlaying(true);
              }}
              onOpenFullscreen={() => setIsFullscreen(true)}
              phaseInfo={phaseInfo}
              onPhaseChange={setPhaseInfo}
            />
          </div>
        </section>

        {/* Complete Android Project Code Explorer */}
        <ProjectCodeExplorer
          onDownloadZip={handleDownloadZip}
          isDownloadingZip={isDownloadingZip}
        />

        {/* 3-Step Build & Deployment Guide */}
        <section id="guide" className="border-t border-zinc-800/80 py-14">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100">
            دليل البناء والتشغيل على أندرويد
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            خطوات تشغيل المشروع وتثبيت الخلفية الحية على الشاشة الرئيسية وشاشة القفل.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-6">
              <div className="text-xs font-mono text-red-500 tabular-nums">01</div>
              <h3 className="mt-2 text-base font-semibold text-zinc-100">
                فتح المشروع في Android Studio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                قم بتحميل ملف ZIP وفك ضغطه، ثم اختر Open من Android Studio وحدد مجلد المشروع لمزامنة Gradle تلقائياً.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-6">
              <div className="text-xs font-mono text-red-500 tabular-nums">02</div>
              <h3 className="mt-2 text-base font-semibold text-zinc-100">
                تثبيت التطبيق على الهاتف
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                شغّل التطبيق على هاتفك أو أنشئ ملف APK عبر Build APK. جميع الرسومات برمجية ولا تحتاج أي صور خارجية.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-6">
              <div className="text-xs font-mono text-red-500 tabular-nums">03</div>
              <h3 className="mt-2 text-base font-semibold text-zinc-100">
                التفعيل على الشاشتين
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                اضغط زر التعيين داخل التطبيق ثم اختر «تعيين كخلفية» وحدد «الشاشة الرئيسية وشاشة القفل».
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/80 py-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-zinc-500">
          <span>خلفية الحمدلله الحية — Android Kotlin Live Wallpaper</span>
          <span>اعداد علي الاديب</span>
        </div>
      </footer>

      {/* Fullscreen Live Canvas Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black"
          role="dialog"
          aria-modal="true"
          aria-label="معاينة الخلفية الحية بملء الشاشة"
        >
          <LiveWallpaperCanvas
            mode="clean"
            isPlaying={isPlaying}
            cycleTrigger={cycleTrigger}
            isFullscreen
          />
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="fixed top-5 right-5 z-50 flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900/85 px-3.5 py-2 text-xs font-medium text-zinc-100 backdrop-blur-sm transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>إغلاق المعاينة</span>
          </button>
        </div>
      )}
    </div>
  );
}
