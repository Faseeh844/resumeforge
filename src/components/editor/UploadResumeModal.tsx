import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileText,
  FileUp,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ResumeDocumentModel, type ResumeData, type ResumeSettings } from '../../domain';
import { resumeImportService } from '../../services';

interface UploadResumeModalProps {
  isOpen: boolean;
  currentSettings: ResumeSettings;
  onClose: () => void;
  onImport: (resume: ResumeData, sourceLabel: string) => void;
}

export function UploadResumeModal({
  isOpen,
  currentSettings,
  onClose,
  onImport,
}: UploadResumeModalProps) {
  const [tab, setTab] = useState<'file' | 'paste'>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawText, setRawText] = useState('');
  const [showRawText, setShowRawText] = useState(false);
  const [parsedResume, setParsedResume] = useState<ResumeData | null>(null);
  const [isJsonBackup, setIsJsonBackup] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const resetState = () => {
    setError(null);
    setFileName(null);
    setRawText('');
    setShowRawText(false);
    setParsedResume(null);
    setIsJsonBackup(false);
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const processFile = async (file: File) => {
    setError(null);
    setIsProcessing(true);
    setFileName(file.name);
    setParsedResume(null);
    setIsJsonBackup(false);

    try {
      const result = await resumeImportService.importFile(file, currentSettings);
      if (result.kind === 'json') {
        setParsedResume(result.resume);
        setIsJsonBackup(true);
        setRawText('');
      } else {
        setRawText(result.rawText);
        setParsedResume(result.resume);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read that file. Try PDF, DOCX, TXT, or JSON.'
      );
      setFileName(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePasteParse = () => {
    setError(null);
    if (!rawText.trim()) {
      setError('Paste your resume text first.');
      return;
    }
    const parsed = resumeImportService.parseRawText(rawText, currentSettings);
    setFileName('Pasted text');
    setIsJsonBackup(false);
    setParsedResume(parsed);
  };

  const handleConfirmImport = () => {
    if (!parsedResume) return;
    onImport(parsedResume, fileName || 'uploaded resume');
    handleClose();
  };

  if (!isOpen) return null;

  const summary = parsedResume ? new ResumeDocumentModel(parsedResume).summarize() : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-resume-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="upload-resume-title" className="text-base font-bold text-slate-900">
              Upload Existing Resume
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              Parsed 100% locally in your browser — never uploaded
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close upload dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="main-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {/* Source Switcher */}
          <div className="mb-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setTab('file');
                setError(null);
              }}
              aria-pressed={tab === 'file'}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'file'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileUp className="h-3.5 w-3.5" />
              Upload File
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('paste');
                setError(null);
              }}
              aria-pressed={tab === 'paste'}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'paste'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Paste Text
            </button>
          </div>

          {tab === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) void processFile(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/70'
                  : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/40'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mb-2.5 h-8 w-8 animate-spin text-indigo-600" />
                  <p className="text-sm font-semibold text-slate-800">
                    Reading &amp; detecting sections...
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Loading local parser in your browser
                  </p>
                </>
              ) : (
                <>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <FileUp className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Drop your resume here or tap to browse
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Supports <strong>PDF</strong>, <strong>DOCX</strong>, <strong>TXT</strong>,{' '}
                    <strong>MD</strong>, or <strong>JSON</strong> backup
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.json,application/pdf,application/json,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processFile(file);
                  e.target.value = '';
                }}
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="paste-resume-textarea"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Paste Resume Text
              </label>
              <textarea
                id="paste-resume-textarea"
                rows={7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={'Alex Morgan\nSoftware Engineer\nalex@example.com | San Francisco, CA\n\nEXPERIENCE\nSenior Engineer — Acme Corp | Jan 2022 – Present\n• Built real-time analytics serving 40k+ users'}
                className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={handlePasteParse}
                disabled={!rawText.trim()}
                className="mt-2.5 inline-flex h-10 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                Detect Sections &amp; Preview
              </button>
            </div>
          )}

          {/* Error alert */}
          {error ? (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          ) : null}

          {/* Parsed summary preview */}
          {parsedResume && summary ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">
                    {isJsonBackup ? 'ResumeForge backup ready' : 'Detected sections & content'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {fileName ? `${fileName} · ` : ''}
                    <strong>{summary.name}</strong>
                    {parsedResume.personalInfo.email ? ` · ${parsedResume.personalInfo.email}` : ''}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {summary.sectionBadges.map((badge, i) => (
                      <span
                        key={`${badge.label}-${i}`}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 ring-1 ring-emerald-200"
                      >
                        {badge.label}
                        {typeof badge.count === 'number' ? (
                          <span className="text-emerald-700">({badge.count})</span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {!isJsonBackup && rawText ? (
                <div className="mt-3 border-t border-emerald-200/70 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setShowRawText((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showRawText ? 'rotate-180' : ''}`}
                    />
                    {showRawText ? 'Hide extracted text' : 'Review or tweak extracted text'}
                  </button>
                  {showRawText ? (
                    <div className="mt-2 space-y-2">
                      <textarea
                        rows={6}
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        className="w-full resize-y rounded-xl border border-emerald-200 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setParsedResume(
                            resumeImportService.parseRawText(rawText, currentSettings)
                          )
                        }
                        className="inline-flex h-8 items-center rounded-lg bg-white px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                      >
                        Re-parse edited text
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <p className="mt-3 text-[11px] text-slate-500">
                After importing, you can fine-tune any field in the editor or directly on the page.
              </p>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="safe-pb flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={!parsedResume}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:text-sm"
          >
            Import &amp; Edit Resume
          </button>
        </div>
      </div>
    </div>
  );
}
