import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileJson,
  FileUp,
  LayoutTemplate,
  Palette,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { useResumeStore } from '../../store/useResumeStore';
import {
  ACCENT_COLORS,
  ResumeDocumentModel,
  type ResumeFontSize,
  type ResumeTemplate,
} from '../../domain';
import { AddSectionCard } from './AddSectionCard';

interface StylePanelProps {
  onOpenUpload: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onReset: () => void;
}

const FONT_SIZES: { id: ResumeFontSize; label: string; desc: string }[] = [
  { id: 'sm', label: 'Compact', desc: 'Fits more on 1 page' },
  { id: 'md', label: 'Balanced', desc: 'Recommended default' },
  { id: 'lg', label: 'Spacious', desc: 'Larger body text' },
];

export function StylePanel({
  onOpenUpload,
  onExportJson,
  onImportJsonFile,
  onReset,
}: StylePanelProps) {
  const resume = useResumeStore((s) => s.resume);
  const resumeModel = new ResumeDocumentModel(resume);
  const settings = resume.settings;
  const updateSettings = useResumeStore((s) => s.updateSettings);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const removeSection = useResumeStore((s) => s.removeSection);

  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setTemplate = (template: ResumeTemplate) => updateSettings({ template });

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= settings.sectionOrder.length) return;
    const next = [...settings.sectionOrder];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    reorderSections(next);
  };

  return (
    <div className="space-y-4">
      {/* Template Picker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <LayoutTemplate className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Template</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Classic miniature card */}
          <button
            type="button"
            onClick={() => setTemplate('classic')}
            aria-pressed={settings.template === 'classic'}
            className={`group relative flex flex-col rounded-xl border-2 p-2.5 text-left transition-all ${
              settings.template === 'classic'
                ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            {settings.template === 'classic' ? (
              <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            ) : null}
            {/* Mini schematic */}
            <div className="mb-2.5 flex h-24 w-full flex-col justify-between rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs">
              <div className="space-y-1 text-center">
                <div className="mx-auto h-2 w-14 rounded-xs bg-slate-800" />
                <div className="mx-auto h-1 w-20 rounded-xs bg-slate-300" />
              </div>
              <div className="space-y-1.5">
                <div className="h-1 w-10 rounded-xs bg-slate-700" />
                <div className="h-[1px] w-full bg-slate-300" />
                <div className="h-1 w-full rounded-xs bg-slate-200" />
                <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
              </div>
              <div className="space-y-1">
                <div className="h-1 w-9 rounded-xs bg-slate-700" />
                <div className="h-[1px] w-full bg-slate-300" />
                <div className="h-1 w-5/6 rounded-xs bg-slate-200" />
              </div>
            </div>
            <span className="text-sm font-bold text-slate-900">Classic</span>
            <span className="text-[11px] text-slate-500">Strict ATS serif layout</span>
          </button>

          {/* Modern miniature card */}
          <button
            type="button"
            onClick={() => setTemplate('modern')}
            aria-pressed={settings.template === 'modern'}
            className={`group relative flex flex-col rounded-xl border-2 p-2.5 text-left transition-all ${
              settings.template === 'modern'
                ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            {settings.template === 'modern' ? (
              <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            ) : null}
            {/* Mini schematic */}
            <div className="mb-2.5 flex h-24 w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs">
              <div className="flex items-start justify-between gap-1 border-b-2 pb-1.5" style={{ borderColor: settings.accentColor }}>
                <div className="space-y-1">
                  <div className="h-2 w-12 rounded-xs bg-slate-900" />
                  <div className="h-1 w-9 rounded-xs" style={{ backgroundColor: settings.accentColor }} />
                </div>
                <div className="space-y-0.5 pt-0.5">
                  <div className="ml-auto h-1 w-7 rounded-xs bg-slate-300" />
                  <div className="ml-auto h-1 w-6 rounded-xs bg-slate-300" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-11 rounded-xs" style={{ backgroundColor: settings.accentColor }} />
                <div className="h-1 w-full rounded-xs bg-slate-200" />
                <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: settings.accentColor }} />
                <div className="flex gap-1">
                  <div className="h-1.5 w-5 rounded-xs bg-slate-200" />
                  <div className="h-1.5 w-6 rounded-xs bg-slate-200" />
                  <div className="h-1.5 w-4 rounded-xs bg-slate-200" />
                </div>
              </div>
            </div>
            <span className="text-sm font-bold text-slate-900">Modern</span>
            <span className="text-[11px] text-slate-500">Compact accent headers</span>
          </button>
        </div>
      </section>

      {/* Accent Color */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Accent Color</h2>
          </div>
          <span className="font-mono text-[11px] text-slate-400 uppercase">
            {settings.accentColor}
          </span>
        </div>
        <p className="mb-3 text-xs text-slate-500">
          {settings.template === 'classic'
            ? 'Applies subtle highlights to links and headers (Classic stays mostly monochrome for ATS clarity).'
            : 'Styles your role title, divider bar, section headers, and links.'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLORS.map((color) => {
            const active = settings.accentColor.toLowerCase() === color.value.toLowerCase();
            return (
              <button
                key={color.value}
                type="button"
                onClick={() => updateSettings({ accentColor: color.value })}
                aria-label={`${color.name} (${color.value})`}
                aria-pressed={active}
                title={color.name}
                style={{ backgroundColor: color.value }}
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95 ${
                  active ? 'ring-2 ring-slate-900 ring-offset-2' : 'ring-1 ring-black/10'
                }`}
              >
                {active ? <Check className="h-4 w-4 text-white stroke-[3]" /> : null}
              </button>
            );
          })}

          <label
            className="relative flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            title="Pick custom hex color"
          >
            <input
              type="color"
              value={settings.accentColor}
              onChange={(e) => updateSettings({ accentColor: e.target.value })}
              className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            <span>Custom</span>
          </label>
        </div>
      </section>

      {/* Font Size */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Type className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Text Size & Density</h2>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {FONT_SIZES.map((size) => {
            const active = settings.fontSize === size.id;
            return (
              <button
                key={size.id}
                type="button"
                onClick={() => updateSettings({ fontSize: size.id })}
                aria-pressed={active}
                className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-2 py-2.5 text-center transition-all ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="text-sm font-bold">{size.label}</span>
                <span className="mt-0.5 text-[10px] leading-tight text-slate-500">
                  {size.desc}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section Order, Visibility & Add/Remove */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <h2 className="mb-1 text-sm font-bold text-slate-900">Sections</h2>
        <p className="mb-3 text-xs text-slate-500">
          Reorder, hide, remove, or add standard and custom sections.
        </p>

        <div className="space-y-1.5">
          {settings.sectionOrder.map((id, index) => {
            const isHidden = settings.hiddenSections.includes(id);
            const label = resumeModel.getSectionLabel(id);
            return (
              <div
                key={id}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 ${
                  isHidden
                    ? 'border-slate-200/70 bg-slate-50 text-slate-400'
                    : 'border-slate-200 bg-white text-slate-800'
                }`}
              >
                <span
                  className={`truncate text-sm font-medium ${isHidden ? 'line-through' : ''}`}
                >
                  {label}
                </span>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveSection(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${label} up`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(index, 1)}
                    disabled={index === settings.sectionOrder.length - 1}
                    aria-label={`Move ${label} down`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSectionVisibility(id)}
                    aria-label={isHidden ? `Show ${label}` : `Hide ${label}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isHidden
                        ? 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'
                        : 'text-indigo-600 hover:bg-indigo-50'
                    }`}
                  >
                    {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSection(id)}
                    aria-label={`Remove ${label}`}
                    title={`Remove ${label}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3">
          <AddSectionCard />
        </div>
      </section>

      {/* Data Portability & Reset */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <h2 className="mb-1 text-sm font-bold text-slate-900">Your Data (100% Local)</h2>
        <p className="mb-3 text-xs text-slate-500">
          Saved automatically in your browser. Upload an existing resume or export JSON to back it up.
        </p>

        <button
          type="button"
          onClick={onOpenUpload}
          className="mb-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
        >
          <FileUp className="h-4 w-4" />
          Upload Resume (PDF / DOCX / TXT / JSON)
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100"
          >
            <FileJson className="h-4 w-4 text-indigo-600" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100"
          >
            <Upload className="h-4 w-4 text-emerald-600" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJsonFile(file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3">
          {confirmReset ? (
            <div className="rounded-xl bg-rose-50 p-3">
              <p className="mb-2.5 text-xs font-medium text-rose-800">
                Clear all resume data from this browser? Export JSON first if you want a backup.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="h-10 flex-1 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Yes, Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-10 flex-1 rounded-xl border border-rose-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/60 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset / Clear Resume
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
