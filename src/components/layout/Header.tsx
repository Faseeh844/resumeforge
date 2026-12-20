import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileJson,
  FileText,
  FileUp,
  Loader2,
  MoreVertical,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';

interface HeaderProps {
  onOpenUpload: () => void;
  onLoadSample: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onDownloadPdf: () => void;
  onReset: () => void;
  isDownloading: boolean;
  justSaved: boolean;
}

export function Header({
  onOpenUpload,
  onLoadSample,
  onExportJson,
  onImportJsonFile,
  onDownloadPdf,
  onReset,
  isDownloading,
  justSaved,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
        setConfirmReset(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportJsonFile(file);
    }
    event.target.value = '';
    setMenuOpen(false);
  };

  return (
    <header className="safe-pt sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1920px] items-center justify-between gap-2 px-3 sm:px-5 lg:h-15">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                ResumeForge
              </span>
              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 md:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                Local only
              </span>
            </div>
            <div className="hidden items-center gap-1 text-[11px] text-slate-500 sm:flex">
              {justSaved ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700">Saved in browser</span>
                </>
              ) : (
                <span>Zero backend · Real ATS PDFs</span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Upload existing resume (PDF / DOCX / TXT / JSON) */}
          <button
            type="button"
            onClick={onOpenUpload}
            aria-label="Upload existing resume"
            title="Upload PDF, DOCX, TXT, or JSON resume"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-2.5 text-xs font-semibold text-indigo-700 shadow-xs transition-colors hover:border-indigo-300 hover:bg-indigo-100 active:bg-indigo-200/70 sm:px-3 sm:text-sm"
          >
            <FileUp className="h-4 w-4" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          {/* Load Sample */}
          <button
            type="button"
            onClick={onLoadSample}
            aria-label="Load sample resume"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 sm:px-3 sm:text-sm"
            title="Load sample resume data"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span className="hidden sm:inline">Load Sample</span>
          </button>

          {/* JSON Export/Import & More menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setConfirmReset(false);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Data backup and JSON options"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 sm:px-3 sm:text-sm"
            >
              <FileJson className="h-4 w-4 text-slate-600" />
              <span className="hidden sm:inline">JSON</span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
              <MoreVertical className="h-3.5 w-3.5 text-slate-400 sm:hidden" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
              >
                <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Backup & Portability
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExportJson();
                    setMenuOpen(false);
                  }}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <FileJson className="h-4 w-4 text-indigo-600" />
                  <div>
                    <div className="leading-tight">Export JSON</div>
                    <div className="text-[11px] font-normal text-slate-400">
                      Save backup to device
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <Upload className="h-4 w-4 text-emerald-600" />
                  <div>
                    <div className="leading-tight">Import JSON</div>
                    <div className="text-[11px] font-normal text-slate-400">
                      Restore from backup file
                    </div>
                  </div>
                </button>

                <div className="my-1.5 border-t border-slate-100" />

                {confirmReset ? (
                  <div className="rounded-xl bg-rose-50 p-2.5">
                    <p className="mb-2 text-xs font-medium text-rose-800">
                      Clear all resume fields? This cannot be undone.
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onReset();
                          setConfirmReset(false);
                          setMenuOpen(false);
                        }}
                        className="h-9 flex-1 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Clear All
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="h-9 flex-1 rounded-lg border border-rose-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setConfirmReset(true)}
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset / Clear Resume</span>
                  </button>
                )}
              </div>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Primary Download PDF button */}
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isDownloading}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 active:bg-slate-950 disabled:cursor-wait disabled:opacity-75 sm:px-4 sm:text-sm"
          >
            {isDownloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{isDownloading ? 'Generating...' : 'Download PDF'}</span>
            <span className="sm:hidden">{isDownloading ? '...' : 'PDF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
