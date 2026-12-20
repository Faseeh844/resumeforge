import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';
import { BulletListEditor } from './BulletListEditor';

export function ExperienceForm() {
  const experience = useResumeStore((s) => s.resume.experience);
  const addExperience = useResumeStore((s) => s.addExperience);
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const removeExperience = useResumeStore((s) => s.removeExperience);
  const moveExperience = useResumeStore((s) => s.moveExperience);

  return (
    <div className="space-y-4">
      {experience.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-sm text-slate-500">
          No work experience added yet. Tap below to add your first role.
        </p>
      ) : null}

      {experience.map((item, index) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {item.role || item.company || `Position ${index + 1}`}
              </p>
              {item.role && item.company ? (
                <p className="truncate text-xs text-slate-500">{item.company}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => moveExperience(index, index - 1)}
                disabled={index === 0}
                aria-label="Move experience up"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveExperience(index, index + 1)}
                disabled={index === experience.length - 1}
                aria-label="Move experience down"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeExperience(item.id)}
                aria-label="Delete experience"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Job Title / Role" htmlFor={`exp-role-${item.id}`}>
              <TextInput
                id={`exp-role-${item.id}`}
                type="text"
                value={item.role}
                onChange={(e) => updateExperience(item.id, { role: e.target.value })}
                placeholder="Software Engineer"
              />
            </Field>
            <Field label="Company" htmlFor={`exp-company-${item.id}`}>
              <TextInput
                id={`exp-company-${item.id}`}
                type="text"
                value={item.company}
                onChange={(e) => updateExperience(item.id, { company: e.target.value })}
                placeholder="Acme Corp"
              />
            </Field>
            <Field label="Location" htmlFor={`exp-loc-${item.id}`} className="sm:col-span-2">
              <TextInput
                id={`exp-loc-${item.id}`}
                type="text"
                value={item.location}
                onChange={(e) => updateExperience(item.id, { location: e.target.value })}
                placeholder="San Francisco, CA or Remote"
              />
            </Field>
            <Field label="Start Date" htmlFor={`exp-start-${item.id}`}>
              <TextInput
                id={`exp-start-${item.id}`}
                type="text"
                value={item.startDate}
                onChange={(e) => updateExperience(item.id, { startDate: e.target.value })}
                placeholder="Mar 2023"
              />
            </Field>
            <Field label="End Date" htmlFor={`exp-end-${item.id}`}>
              <TextInput
                id={`exp-end-${item.id}`}
                type="text"
                value={item.current ? 'Present' : item.endDate}
                disabled={item.current}
                onChange={(e) => updateExperience(item.id, { endDate: e.target.value })}
                placeholder="Dec 2025"
              />
            </Field>
          </div>

          <label className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2.5 select-none">
            <input
              type="checkbox"
              checked={item.current}
              onChange={(e) =>
                updateExperience(item.id, {
                  current: e.target.checked,
                  endDate: e.target.checked ? 'Present' : item.endDate === 'Present' ? '' : item.endDate,
                })
              }
              className="h-4.5 w-4.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-xs font-medium text-slate-700">I currently work here</span>
          </label>

          <div className="mt-4">
            <BulletListEditor
              bullets={item.bullets}
              onChange={(bullets) => updateExperience(item.id, { bullets })}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addExperience}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <Plus className="h-4 w-4" />
        Add Work Experience
      </button>
    </div>
  );
}
