import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';
import { BulletListEditor } from './BulletListEditor';

interface CustomSectionFormProps {
  sectionId: string;
}

export function CustomSectionForm({ sectionId }: CustomSectionFormProps) {
  const section = useResumeStore((s) =>
    s.resume.customSections.find((item) => item.id === sectionId)
  );
  const updateCustomSectionTitle = useResumeStore((s) => s.updateCustomSectionTitle);
  const addCustomEntry = useResumeStore((s) => s.addCustomEntry);
  const updateCustomEntry = useResumeStore((s) => s.updateCustomEntry);
  const removeCustomEntry = useResumeStore((s) => s.removeCustomEntry);
  const moveCustomEntry = useResumeStore((s) => s.moveCustomEntry);

  if (!section) return null;

  return (
    <div className="space-y-4">
      <Field label="Section Title" htmlFor={`custom-title-${section.id}`}>
        <TextInput
          id={`custom-title-${section.id}`}
          type="text"
          value={section.title}
          onChange={(e) => updateCustomSectionTitle(section.id, e.target.value)}
          placeholder="e.g., Certifications, Awards, Languages"
        />
      </Field>

      {section.entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-sm text-slate-500">
          No entries yet. Tap below to add an item to {section.title || 'this section'}.
        </p>
      ) : null}

      {section.entries.map((entry, index) => (
        <div
          key={entry.id}
          className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {entry.title || entry.subtitle || `Item ${index + 1}`}
              </p>
              {entry.title && entry.subtitle ? (
                <p className="truncate text-xs text-slate-500">{entry.subtitle}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => moveCustomEntry(section.id, index, index - 1)}
                disabled={index === 0}
                aria-label="Move entry up"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveCustomEntry(section.id, index, index + 1)}
                disabled={index === section.entries.length - 1}
                aria-label="Move entry down"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeCustomEntry(section.id, entry.id)}
                aria-label="Delete entry"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Title / Name" htmlFor={`ce-title-${entry.id}`}>
              <TextInput
                id={`ce-title-${entry.id}`}
                type="text"
                value={entry.title}
                onChange={(e) =>
                  updateCustomEntry(section.id, entry.id, { title: e.target.value })
                }
                placeholder="AWS Solutions Architect"
              />
            </Field>
            <Field label="Date / Year" htmlFor={`ce-date-${entry.id}`} hint="Optional">
              <TextInput
                id={`ce-date-${entry.id}`}
                type="text"
                value={entry.date}
                onChange={(e) =>
                  updateCustomEntry(section.id, entry.id, { date: e.target.value })
                }
                placeholder="2025"
              />
            </Field>
            <Field
              label="Subtitle / Organization / Level"
              htmlFor={`ce-sub-${entry.id}`}
              hint="Optional"
              className="sm:col-span-2"
            >
              <TextInput
                id={`ce-sub-${entry.id}`}
                type="text"
                value={entry.subtitle}
                onChange={(e) =>
                  updateCustomEntry(section.id, entry.id, { subtitle: e.target.value })
                }
                placeholder="Amazon Web Services · Credential ID #12345"
              />
            </Field>
          </div>

          <div className="mt-4">
            <BulletListEditor
              label="Details & Bullets (optional)"
              bullets={entry.bullets}
              placeholder="Add concise notes or highlights..."
              onChange={(bullets) =>
                updateCustomEntry(section.id, entry.id, { bullets })
              }
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => addCustomEntry(section.id)}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <Plus className="h-4 w-4" />
        Add Entry
      </button>
    </div>
  );
}
