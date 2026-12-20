import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';

export function EducationForm() {
  const education = useResumeStore((s) => s.resume.education);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const removeEducation = useResumeStore((s) => s.removeEducation);
  const moveEducation = useResumeStore((s) => s.moveEducation);

  return (
    <div className="space-y-4">
      {education.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-sm text-slate-500">
          No education entries yet. Add your degree, bootcamp, or certification.
        </p>
      ) : null}

      {education.map((item, index) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {item.institution || item.degree || `Education ${index + 1}`}
              </p>
              {item.institution && item.degree ? (
                <p className="truncate text-xs text-slate-500">{item.degree}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => moveEducation(index, index - 1)}
                disabled={index === 0}
                aria-label="Move education up"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveEducation(index, index + 1)}
                disabled={index === education.length - 1}
                aria-label="Move education down"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeEducation(item.id)}
                aria-label="Delete education"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Institution" htmlFor={`edu-inst-${item.id}`} className="sm:col-span-2">
              <TextInput
                id={`edu-inst-${item.id}`}
                type="text"
                value={item.institution}
                onChange={(e) => updateEducation(item.id, { institution: e.target.value })}
                placeholder="University of Washington"
              />
            </Field>
            <Field label="Degree / Program" htmlFor={`edu-degree-${item.id}`} className="sm:col-span-2">
              <TextInput
                id={`edu-degree-${item.id}`}
                type="text"
                value={item.degree}
                onChange={(e) => updateEducation(item.id, { degree: e.target.value })}
                placeholder="B.S. in Computer Science"
              />
            </Field>
            <Field label="Location" htmlFor={`edu-loc-${item.id}`}>
              <TextInput
                id={`edu-loc-${item.id}`}
                type="text"
                value={item.location}
                onChange={(e) => updateEducation(item.id, { location: e.target.value })}
                placeholder="Seattle, WA"
              />
            </Field>
            <Field label="GPA" htmlFor={`edu-gpa-${item.id}`} hint="Optional">
              <TextInput
                id={`edu-gpa-${item.id}`}
                type="text"
                value={item.gpa}
                onChange={(e) => updateEducation(item.id, { gpa: e.target.value })}
                placeholder="3.82 / 4.0"
              />
            </Field>
            <Field label="Start Date" htmlFor={`edu-start-${item.id}`}>
              <TextInput
                id={`edu-start-${item.id}`}
                type="text"
                value={item.startDate}
                onChange={(e) => updateEducation(item.id, { startDate: e.target.value })}
                placeholder="Sep 2016"
              />
            </Field>
            <Field label="End Date" htmlFor={`edu-end-${item.id}`}>
              <TextInput
                id={`edu-end-${item.id}`}
                type="text"
                value={item.endDate}
                onChange={(e) => updateEducation(item.id, { endDate: e.target.value })}
                placeholder="Jun 2020"
              />
            </Field>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addEducation}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <Plus className="h-4 w-4" />
        Add Education
      </button>
    </div>
  );
}
