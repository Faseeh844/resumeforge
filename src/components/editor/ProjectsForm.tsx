import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { Field, TextInput } from '../common/FormFields';
import { BulletListEditor } from './BulletListEditor';

export function ProjectsForm() {
  const projects = useResumeStore((s) => s.resume.projects);
  const addProject = useResumeStore((s) => s.addProject);
  const updateProject = useResumeStore((s) => s.updateProject);
  const removeProject = useResumeStore((s) => s.removeProject);
  const moveProject = useResumeStore((s) => s.moveProject);

  return (
    <div className="space-y-4">
      {projects.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-sm text-slate-500">
          No projects added yet. Showcase open-source, side, or shipped work.
        </p>
      ) : null}

      {projects.map((item, index) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {item.name || `Project ${index + 1}`}
              </p>
              {item.techStack ? (
                <p className="truncate text-xs text-slate-500">{item.techStack}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => moveProject(index, index - 1)}
                disabled={index === 0}
                aria-label="Move project up"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveProject(index, index + 1)}
                disabled={index === projects.length - 1}
                aria-label="Move project down"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeProject(item.id)}
                aria-label="Delete project"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Project Name" htmlFor={`proj-name-${item.id}`}>
              <TextInput
                id={`proj-name-${item.id}`}
                type="text"
                value={item.name}
                onChange={(e) => updateProject(item.id, { name: e.target.value })}
                placeholder="QueryLens SQL Explorer"
              />
            </Field>
            <Field label="Link (GitHub / Live URL)" htmlFor={`proj-link-${item.id}`}>
              <TextInput
                id={`proj-link-${item.id}`}
                type="url"
                value={item.link}
                onChange={(e) => updateProject(item.id, { link: e.target.value })}
                placeholder="github.com/username/project"
              />
            </Field>
            <Field
              label="Tech Stack"
              htmlFor={`proj-tech-${item.id}`}
              hint="Comma-separated"
              className="sm:col-span-2"
            >
              <TextInput
                id={`proj-tech-${item.id}`}
                type="text"
                value={item.techStack}
                onChange={(e) => updateProject(item.id, { techStack: e.target.value })}
                placeholder="React, TypeScript, Tailwind CSS"
              />
            </Field>
          </div>

          <div className="mt-4">
            <BulletListEditor
              label="Description & Outcomes"
              bullets={item.bullets}
              placeholder="What you built and why it mattered..."
              onChange={(bullets) => updateProject(item.id, { bullets })}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addProject}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <Plus className="h-4 w-4" />
        Add Project
      </button>
    </div>
  );
}
