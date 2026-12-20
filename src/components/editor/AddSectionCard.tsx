import { Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useResumeStore } from '../../store/useResumeStore';
import {
  ALL_SECTIONS,
  CUSTOM_SECTION_PRESETS,
  SECTION_META,
  type BuiltInSectionId,
} from '../../domain';
import { TextInput } from '../common/FormFields';

interface AddSectionCardProps {
  onAdded?: (sectionId: string) => void;
}

export function AddSectionCard({ onAdded }: AddSectionCardProps) {
  const sectionOrder = useResumeStore((s) => s.resume.settings.sectionOrder);
  const customSections = useResumeStore((s) => s.resume.customSections);
  const addBuiltInSection = useResumeStore((s) => s.addBuiltInSection);
  const addCustomSection = useResumeStore((s) => s.addCustomSection);

  const [open, setOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');

  const missingBuiltIns = ALL_SECTIONS.filter((id) => !sectionOrder.includes(id));
  const existingTitles = new Set(
    customSections.map((s) => s.title.trim().toLowerCase())
  );

  const handleAddBuiltIn = (id: BuiltInSectionId) => {
    addBuiltInSection(id);
    onAdded?.(id);
    setOpen(false);
  };

  const handleAddCustom = (title: string) => {
    const clean = title.trim();
    if (!clean) return;
    const id = addCustomSection(clean);
    setCustomTitle('');
    setOpen(false);
    onAdded?.(id);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-700 active:bg-indigo-50"
      >
        <Plus className="h-4 w-4" />
        Add Section
        {missingBuiltIns.length > 0 ? (
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
            {missingBuiltIns.length} removed
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm ring-2 ring-indigo-500/10">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Add a Section</h3>
          <p className="text-xs text-slate-500">Restore a removed section or create a custom one.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close add section menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Removed built-in sections */}
      {missingBuiltIns.length > 0 ? (
        <div className="mb-4">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <RotateCcw className="h-3 w-3" />
            Removed Standard Sections
          </div>
          <div className="flex flex-wrap gap-2">
            {missingBuiltIns.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleAddBuiltIn(id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" />
                {SECTION_META[id].label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Custom section presets */}
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          <Sparkles className="h-3 w-3" />
          Popular Custom Sections
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {CUSTOM_SECTION_PRESETS.map((preset) => {
            const added = existingTitles.has(preset.title.toLowerCase());
            return (
              <button
                key={preset.title}
                type="button"
                onClick={() => handleAddCustom(preset.title)}
                className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Plus className="h-3.5 w-3.5 text-indigo-600" />
                  {preset.title}
                  {added ? (
                    <span className="text-[10px] font-medium text-slate-400">(add another)</span>
                  ) : null}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500">{preset.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom title input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAddCustom(customTitle);
        }}
        className="border-t border-slate-100 pt-3"
      >
        <label
          htmlFor="add-custom-section-input"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Or Create Your Own
        </label>
        <div className="flex gap-2">
          <TextInput
            id="add-custom-section-input"
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="e.g., Leadership, Patents, Conferences"
          />
          <button
            type="submit"
            disabled={!customTitle.trim()}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 lg:h-10"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </form>
    </div>
  );
}
