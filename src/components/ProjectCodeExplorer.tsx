import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Search } from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidProjectFile } from '../data/androidProjectFiles';

interface ProjectCodeExplorerProps {
  onDownloadZip: () => void;
  isDownloadingZip: boolean;
}

export function ProjectCodeExplorer({
  onDownloadZip,
  isDownloadingZip,
}: ProjectCodeExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(ANDROID_PROJECT_FILES[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ANDROID_PROJECT_FILES;
    return ANDROID_PROJECT_FILES.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeFile: AndroidProjectFile =
    ANDROID_PROJECT_FILES.find((f) => f.id === selectedId) ?? ANDROID_PROJECT_FILES[0];

  const lineCount = activeFile.content.split('\n').length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = activeFile.content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name.includes('/')
      ? activeFile.name.split('/').pop() || 'file.txt'
      : activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="files" className="border-t border-zinc-800/80 py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-100">
            ملفات مشروع أندرويد الكاملة
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            جميع ملفات Kotlin و XML و Gradle المطلوبة لبناء التطبيق وتشغيله مباشرة في Android Studio دون أي صور خارجية.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloadingZip}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-red-500 disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{isDownloadingZip ? 'جارٍ التجهيز...' : 'تحميل المشروع كامل (ZIP)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-zinc-800 bg-[#0D0D10] lg:grid-cols-[310px_1fr]">
        {/* File Tree Sidebar */}
        <aside className="flex flex-col border-b border-zinc-800 bg-zinc-950/70 lg:border-b-0 lg:border-l">
          <div className="border-b border-zinc-800/80 p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="تصفية الملفات..."
                aria-label="تصفية ملفات المشروع"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/90 py-2 pr-9 pl-3 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-red-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex max-h-[340px] flex-col divide-y divide-zinc-900 overflow-y-auto lg:max-h-[600px]">
            {filteredFiles.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-zinc-500">
                لا توجد ملفات مطابقة لبحثك.
              </div>
            ) : (
              filteredFiles.map((file) => {
                const isSelected = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className={`flex w-full items-start gap-2.5 px-3.5 py-3 text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-900 text-zinc-100'
                        : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
                    }`}
                  >
                    <FileCode2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isSelected ? 'text-red-500' : 'text-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        dir="ltr"
                        className="truncate text-left font-mono text-xs font-medium"
                      >
                        {file.name}
                      </div>
                      <div className="mt-1 line-clamp-1 text-[11px] text-zinc-500">
                        {file.summary}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Code Viewer Pane */}
        <div className="flex min-w-0 flex-col">
          {/* Code Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/40 px-4 py-3">
            <div className="min-w-0">
              <div dir="ltr" className="truncate font-mono text-xs font-medium text-zinc-200">
                {activeFile.path}
              </div>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                <span>{activeFile.language.toUpperCase()}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{lineCount} سطر</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activeFile.summary}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadSingleFile}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تنزيل</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-700 cursor-pointer"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>نسخ الكود</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Monospace Source Code */}
          <div
            dir="ltr"
            className="max-h-[600px] overflow-auto bg-[#0A0A0D] p-4 font-mono text-[12.5px] leading-6 text-zinc-200"
          >
            <table className="w-full border-collapse">
              <tbody>
                {activeFile.content.split('\n').map((line, idx) => (
                  <tr key={idx} className="hover:bg-zinc-900/50">
                    <td className="w-10 select-none pr-4 text-right text-[11px] text-zinc-600 tabular-nums align-top">
                      {idx + 1}
                    </td>
                    <td className="whitespace-pre text-zinc-200">
                      {line.length > 0 ? line : ' '}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
