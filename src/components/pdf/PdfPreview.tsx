import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileEdit,
  FileText,
  Loader2,
  Minimize2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ResumeData } from '../../domain';
import { FileService, PdfExportService } from '../../services';
import { useResumeStore } from '../../store/useResumeStore';
import { AddSectionCard } from '../editor/AddSectionCard';
import { PdfCanvasPreview } from './PdfCanvasPreview';
import { ResumeSheetPreview } from './ResumeSheetPreview';

interface PdfPreviewProps {
  data: ResumeData;
  onDownloadPdf: () => void;
  isDownloading: boolean;
  defaultMode?: 'pdf' | 'sheet';
}

export function PdfPreview({
  data,
  onDownloadPdf,
  isDownloading,
  defaultMode = 'sheet',
}: PdfPreviewProps) {
  const updateSettings = useResumeStore((s) => s.updateSettings);

  const [mode, setMode] = useState<'pdf' | 'sheet'>(defaultMode);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfSize, setPdfSize] = useState<number | null>(null);
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeUrlRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    setIsGenerating(true);
    setError(null);

    const timer = window.setTimeout(async () => {
      const requestId = ++requestIdRef.current;
      try {
        const blob = await PdfExportService.generateBlob(data);
        if (cancelled || requestId !== requestIdRef.current) return;

        const pages = await PdfExportService.countPages(blob);
        if (cancelled || requestId !== requestIdRef.current) return;

        const nextUrl = URL.createObjectURL(blob);
        const prevUrl = activeUrlRef.current;
        activeUrlRef.current = nextUrl;

        setPdfBlob(blob);
        setPdfUrl(nextUrl);
        setPdfSize(blob.size);
        setPdfPageCount(pages);
        setIsGenerating(false);

        if (prevUrl) {
          window.setTimeout(() => URL.revokeObjectURL(prevUrl), 800);
        }
      } catch (err) {
        if (cancelled || requestId !== requestIdRef.current) return;
        console.error('PDF generation failed:', err);
        setError('Could not render PDF preview. Try checking for unsupported special characters.');
        setIsGenerating(false);
      }
    }, 380);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [data]);

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
    };
  }, []);

  const handleFitOnePage = () => {
    if (data.settings.fontSize === 'lg') {
      updateSettings({ fontSize: 'md' });
    } else if (data.settings.fontSize === 'md') {
      updateSettings({ fontSize: 'sm' });
    }
  };

  const canCompact =
    pdfPageCount !== null && pdfPageCount > 1 && data.settings.fontSize !== 'sm';
  const pageLabel =
    pdfPageCount === null ? '' : `${pdfPageCount} ${pdfPageCount === 1 ? 'page' : 'pages'}`;

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-200/70">
      {/* Preview Toolbar — matches desktop left tab bar height (h-14) for crisp lining */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Mode toggle */}
          <div className="inline-flex shrink-0 rounded-xl bg-slate-100 p-0.5 ring-1 ring-slate-200/80">
            <button
              type="button"
              onClick={() => setMode('sheet')}
              aria-pressed={mode === 'sheet'}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                mode === 'sheet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileEdit className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Edit Page</span>
              <span className="sm:hidden">Page</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('pdf')}
              aria-pressed={mode === 'pdf'}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                mode === 'pdf'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF</span>
              {pdfPageCount !== null && pdfPageCount > 1 ? (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800">
                  {pdfPageCount}p
                </span>
              ) : null}
            </button>
          </div>

          {/* Live PDF status & exact page count */}
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-600" />
                <span className="hidden truncate sm:inline">Syncing PDF...</span>
              </>
            ) : error ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                <span className="truncate text-rose-600">Preview error</span>
              </>
            ) : pdfSize !== null && pdfPageCount !== null ? (
              <>
                {pdfPageCount > 1 ? (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                )}
                <span
                  className={`hidden truncate font-medium sm:inline ${
                    pdfPageCount > 1 ? 'text-amber-700' : 'text-slate-600'
                  }`}
                >
                  {pageLabel} · {FileService.formatBytes(pdfSize)}
                </span>
                <span
                  className={`truncate font-medium sm:hidden ${
                    pdfPageCount > 1 ? 'text-amber-700' : 'text-slate-600'
                  }`}
                >
                  {pdfPageCount}p
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* Fit / Open / Download controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          {canCompact ? (
            <button
              type="button"
              onClick={handleFitOnePage}
              className="hidden h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 sm:inline-flex"
              title="Reduce text density to fit cleanly on 1 page"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Fit 1 Page
            </button>
          ) : null}
          {pdfUrl ? (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              title="Open generated PDF in a new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open PDF</span>
              <span className="sm:hidden">Open</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isDownloading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-70 lg:hidden"
          >
            {isDownloading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Preview Body */}
      <div className="main-scroll relative min-h-0 flex-1 overflow-auto">
        {error && mode === 'pdf' ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="max-w-sm rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
              <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-rose-500" />
              <h3 className="text-sm font-bold text-slate-900">PDF Preview Unavailable</h3>
              <p className="mt-1 text-xs text-slate-600">{error}</p>
              <button
                type="button"
                onClick={() => setMode('sheet')}
                className="mt-3 inline-flex h-9 items-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white"
              >
                Switch to Edit Page
              </button>
            </div>
          </div>
        ) : mode === 'pdf' ? (
          <div className="px-3 py-4 pb-12 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
            <div className="mx-auto mb-3 flex max-w-[760px] flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                Exact exported PDF preview{pageLabel ? ` · ${pageLabel}` : ''} — what you see is what you download
              </span>
              {canCompact ? (
                <button
                  type="button"
                  onClick={handleFitOnePage}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Minimize2 className="h-3 w-3" />
                  Fit 1 Page
                </button>
              ) : null}
            </div>
            {pdfBlob ? (
              <PdfCanvasPreview blob={pdfBlob} onPageCount={setPdfPageCount} />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-white/70 p-10 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-slate-700">Building your ATS PDF...</p>
              </div>
            )}
          </div>
        ) : (
          <div className="px-3 py-4 pb-12 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
            <div className="mx-auto mb-3 flex max-w-[722px] items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <FileEdit className="h-3.5 w-3.5 text-indigo-600" />
                Click any text on the page to edit directly · Changes sync to both panes &amp; PDF
              </span>
              <span className="hidden shrink-0 text-slate-400 sm:inline">
                Enter adds bullet
              </span>
            </div>

            {pdfPageCount !== null && pdfPageCount > 1 ? (
              <div className="mx-auto mb-3 flex max-w-[722px] flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  Exported PDF is <strong>{pdfPageCount} pages</strong>.
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMode('pdf')}
                    className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100/50"
                  >
                    View Exact Pages
                  </button>
                  {canCompact ? (
                    <button
                      type="button"
                      onClick={handleFitOnePage}
                      className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                    >
                      Fit 1 Page
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <ResumeSheetPreview data={data} />
            <div className="mx-auto mt-4 max-w-[722px]">
              <AddSectionCard />
            </div>
            <p className="mx-auto mt-4 max-w-[722px] text-center text-[11px] text-slate-500">
              Live editable US Letter sheet · Switch to <strong>PDF</strong> tab to inspect exact final pages before downloading.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
