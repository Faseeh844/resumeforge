import { Palette, PenSquare } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorPanel } from './components/editor/EditorPanel';
import { StylePanel } from './components/editor/StylePanel';
import { UploadResumeModal } from './components/editor/UploadResumeModal';
import { BottomNav, type ActiveTab } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';
import { PdfPreview } from './components/pdf/PdfPreview';
import { Toast, type ToastMessage } from './components/layout/Toast';
import type { ResumeData } from './domain';
import { FileService, PdfExportService } from './services';
import { useResumeStore } from './store/useResumeStore';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export default function App() {
  const resume = useResumeStore((s) => s.resume);
  const loadSampleResume = useResumeStore((s) => s.loadSampleResume);
  const resetResume = useResumeStore((s) => s.resetResume);
  const importResume = useResumeStore((s) => s.importResume);

  const isDesktop = useIsDesktop();
  const [mobileTab, setMobileTab] = useState<ActiveTab>('edit');
  const [desktopSideTab, setDesktopSideTab] = useState<'edit' | 'style'>('edit');
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const didMountRef = useRef(false);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
    },
    []
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setJustSaved(true);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setJustSaved(false), 1800);
  }, [resume]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleLoadSample = useCallback(() => {
    loadSampleResume();
    showToast('Sample resume loaded', 'info');
  }, [loadSampleResume, showToast]);

  const handleReset = useCallback(() => {
    resetResume();
    showToast('Resume cleared', 'info');
  }, [resetResume, showToast]);

  const handleExportJson = useCallback(() => {
    try {
      FileService.exportResumeAsJson(resume);
      showToast('Exported JSON backup', 'success');
    } catch {
      showToast('Could not export JSON', 'error');
    }
  }, [resume, showToast]);

  const handleImportJsonFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const ok = importResume(parsed);
          if (ok) {
            showToast(`Imported ${file.name}`, 'success');
          } else {
            showToast('Invalid resume JSON format', 'error');
          }
        } catch {
          showToast('Could not parse JSON file', 'error');
        }
      };
      reader.onerror = () => showToast('Failed to read file', 'error');
      reader.readAsText(file);
    },
    [importResume, showToast]
  );

  const handleImportParsedResume = useCallback(
    (parsed: ResumeData, sourceLabel: string) => {
      const ok = importResume(parsed);
      if (ok) {
        showToast(`Imported ${sourceLabel}`, 'success');
      } else {
        showToast('Could not import resume data', 'error');
      }
    },
    [importResume, showToast]
  );

  const handleDownloadPdf = useCallback(async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const filename = await PdfExportService.download(resume);
      showToast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      console.error('PDF download error:', err);
      showToast('PDF export failed — check your fields', 'error');
    } finally {
      setIsDownloading(false);
    }
  }, [isDownloading, resume, showToast]);

  const activeSideTab = isDesktop ? desktopSideTab : mobileTab;

  return (
    <div className="flex h-dvh flex-col bg-slate-50 text-slate-900">
      <Header
        onOpenUpload={() => setUploadOpen(true)}
        onLoadSample={handleLoadSample}
        onExportJson={handleExportJson}
        onImportJsonFile={handleImportJsonFile}
        onDownloadPdf={handleDownloadPdf}
        onReset={handleReset}
        isDownloading={isDownloading}
        justSaved={justSaved}
      />

      {/* Main Content Area */}
      <main className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left pane on desktop / active Edit or Style pane on mobile */}
        {isDesktop || mobileTab === 'edit' || mobileTab === 'style' ? (
          <div className="flex min-h-0 w-full flex-col border-slate-200 bg-slate-50 lg:w-[46%] lg:max-w-[620px] lg:min-w-[420px] lg:border-r xl:w-[44%]">
            {/* Desktop Edit / Style Segmented Switcher — matches right toolbar height (h-14) */}
            {isDesktop ? (
              <div className="flex h-14 shrink-0 items-center border-b border-slate-200 bg-white px-5">
                <div className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-0.5 ring-1 ring-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setDesktopSideTab('edit')}
                    aria-pressed={desktopSideTab === 'edit'}
                    className={`flex h-8 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all ${
                      desktopSideTab === 'edit'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <PenSquare className="h-3.5 w-3.5" />
                    Edit Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesktopSideTab('style')}
                    aria-pressed={desktopSideTab === 'style'}
                    className={`flex h-8 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all ${
                      desktopSideTab === 'style'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Style & Layout
                  </button>
                </div>
              </div>
            ) : null}

            {/* Scrollable Form Container */}
            <div className="main-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-4 pb-24 sm:px-5 lg:py-5 lg:pb-8">
              <div className="mx-auto max-w-2xl">
                {activeSideTab === 'style' ? (
                  <StylePanel
                    onOpenUpload={() => setUploadOpen(true)}
                    onExportJson={handleExportJson}
                    onImportJsonFile={handleImportJsonFile}
                    onReset={handleReset}
                  />
                ) : (
                  <EditorPanel />
                )}

                <footer className="mt-6 pb-2 text-center text-[11px] text-slate-400">
                  100% client-side · Data stays in your browser&apos;s <code>localStorage</code>
                </footer>
              </div>
            </div>
          </div>
        ) : null}

        {/* Right live preview pane on desktop / Preview tab on mobile */}
        {isDesktop || mobileTab === 'preview' ? (
          <div className="min-h-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
            <PdfPreview
              data={resume}
              onDownloadPdf={handleDownloadPdf}
              isDownloading={isDownloading}
              defaultMode="sheet"
            />
          </div>
        ) : null}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav activeTab={mobileTab} onChange={setMobileTab} />

      <UploadResumeModal
        isOpen={uploadOpen}
        currentSettings={resume.settings}
        onClose={() => setUploadOpen(false)}
        onImport={handleImportParsedResume}
      />

      <Toast toast={toast} />
    </div>
  );
}
