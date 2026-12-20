import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';

export function SkillsForm() {
  const skills = useResumeStore((s) => s.resume.skills);
  const addSkillGroup = useResumeStore((s) => s.addSkillGroup);
  const updateSkillGroup = useResumeStore((s) => s.updateSkillGroup);
  const removeSkillGroup = useResumeStore((s) => s.removeSkillGroup);
  const moveSkillGroup = useResumeStore((s) => s.moveSkillGroup);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const addSkillItems = (groupId: string, currentItems: string[], raw: string) => {
    const tokens = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !currentItems.includes(s));
    if (tokens.length === 0) return;
    updateSkillGroup(groupId, { items: [...currentItems, ...tokens] });
    setDrafts((prev) => ({ ...prev, [groupId]: '' }));
  };

  const removeSkillItem = (groupId: string, currentItems: string[], index: number) => {
    updateSkillGroup(groupId, { items: currentItems.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-4">
      {skills.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-sm text-slate-500">
          No skill groups yet. Group skills by category (e.g., Languages, Frontend, Tools).
        </p>
      ) : null}

      {skills.map((group, index) => {
        const draft = drafts[group.id] ?? '';
        return (
          <div
            key={group.id}
            className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <p className="truncate text-sm font-bold text-slate-900">
                {group.category || `Skill Group ${index + 1}`}
              </p>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => moveSkillGroup(index, index - 1)}
                  disabled={index === 0}
                  aria-label="Move skill group up"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSkillGroup(index, index + 1)}
                  disabled={index === skills.length - 1}
                  aria-label="Move skill group down"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeSkillGroup(group.id)}
                  aria-label="Delete skill group"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <Field label="Category" htmlFor={`skill-cat-${group.id}`}>
              <TextInput
                id={`skill-cat-${group.id}`}
                type="text"
                value={group.category}
                onChange={(e) => updateSkillGroup(group.id, { category: e.target.value })}
                placeholder="Languages, Frameworks, Tools..."
              />
            </Field>

            <div className="mt-3">
              <div className="mb-1.5 flex items-baseline justify-between">
                <label
                  htmlFor={`skill-add-${group.id}`}
                  className="text-xs font-semibold tracking-wide text-slate-700"
                >
                  Skills
                </label>
                <span className="text-[11px] text-slate-400">Press Enter or comma to add</span>
              </div>

              {group.items.length > 0 ? (
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {group.items.map((skill, skillIdx) => (
                    <span
                      key={`${group.id}-${skill}-${skillIdx}`}
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-1 pr-1.5 pl-3 text-xs font-medium text-indigo-800 ring-1 ring-indigo-200/70"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkillItem(group.id, group.items, skillIdx)}
                        aria-label={`Remove ${skill}`}
                        className="flex h-5 w-5 items-center justify-center rounded-full text-indigo-500 transition-colors hover:bg-indigo-200/70 hover:text-indigo-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="flex gap-2">
                <TextInput
                  id={`skill-add-${group.id}`}
                  type="text"
                  value={draft}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [group.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addSkillItems(group.id, group.items, draft);
                    }
                  }}
                  placeholder="TypeScript, React, Docker..."
                />
                <button
                  type="button"
                  onClick={() => addSkillItems(group.id, group.items, draft)}
                  disabled={!draft.trim()}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 lg:h-10"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={addSkillGroup}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <Plus className="h-4 w-4" />
        Add Skill Category
      </button>
    </div>
  );
}
