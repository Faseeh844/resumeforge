import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileEdit,
  FileText,
  Loader2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ResumeData } from '../../domain';
import { FileService, PdfExportService } from '../../services';
import { AddSectionCard } from '../editor/AddSectionCard';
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
  const [mode, setMode] = useState<'pdf' | 'sheet'>(defaultMode);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfSize, setPdfSize] = useState<number | null>(null);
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

        const nextUrl = URL.createObjectURL(blob);
        const prevUrl = activeUrlRef.current;
        activeUrlRef.current = nextUrl;

        setPdfUrl(nextUrl);
        setPdfSize(blob.size);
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
              PDF
            </button>
          </div>

          {/* Live PDF status */}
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
            ) : pdfSize !== null ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="hidden truncate sm:inline">
                  ATS PDF ready · {FileService.formatBytes(pdfSize)}
                </span>
                <span className="truncate sm:hidden">{FileService.formatBytes(pdfSize)}</span>
              </>
            ) : null}
          </div>
        </div>

        {/* Open / Download controls */}
        <div className="flex shrink-0 items-center gap-1.5">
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
          <div className="flex h-full min-h-[520px] w-full flex-col p-3 sm:p-5">
            {pdfUrl ? (
              <div className="relative flex-1 overflow-hidden rounded-xl bg-slate-700 shadow-lg ring-1 ring-slate-900/10">
                <iframe
                  title="Live ATS PDF preview"
                  src={`${pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
                  className="h-full w-full border-0 bg-white"
                />
                {isGenerating ? (
                  <div className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1.5 text-[11px] font-medium text-white shadow-md backdrop-blur-xs">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Updating...
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-white/70 p-8 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-slate-700">Building your ATS PDF...</p>
                <p className="text-xs text-slate-500">
                  Generated locally in your browser with selectable text.
                </p>
              </div>
            )}
            <p className="mt-2.5 text-center text-[11px] text-slate-500">
              If your browser or webview hides embedded PDFs, click{' '}
              <button
                type="button"
                onClick={() => setMode('sheet')}
                className="font-semibold text-indigo-700 underline underline-offset-2"
              >
                Edit Page
              </button>{' '}
              or <strong>Open PDF</strong>.
            </p>
          </div>
        ) : (
          <div className="px-3 py-4 pb-12 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
            <div className="mx-auto mb-3 flex max-w-[760px] items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <FileEdit className="h-3.5 w-3.5 text-indigo-600" />
                Click any text on the page to edit directly · Changes sync to both panes &amp; PDF
              </span>
              <span className="hidden shrink-0 text-slate-400 sm:inline">
                Enter adds bullet
              </span>
            </div>
            <ResumeSheetPreview data={data} />
            <div className="mx-auto mt-4 max-w-[760px]">
              <AddSectionCard />
            </div>
            <p className="mx-auto mt-4 max-w-[760px] text-center text-[11px] text-slate-500">
              Live editable document · Exported files are real, selectable-text PDFs generated by{' '}
              <code className="font-mono text-[10px]">@react-pdf/renderer</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
