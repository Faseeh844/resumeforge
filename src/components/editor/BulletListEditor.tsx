import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

interface BulletListEditorProps {
  label?: string;
  bullets: string[];
  placeholder?: string;
  onChange: (bullets: string[]) => void;
}

export function BulletListEditor({
  label = 'Highlights & Impact',
  bullets,
  placeholder = 'Quantify your impact (e.g., Improved load time by 35%...)',
  onChange,
}: BulletListEditorProps) {
  const updateBullet = (index: number, value: string) => {
    const next = [...bullets];
    next[index] = value;
    onChange(next);
  };

  const addBullet = () => {
    onChange([...bullets, '']);
  };

  const removeBullet = (index: number) => {
    const next = bullets.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : ['']);
  };

  const moveBullet = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= bullets.length) return;
    const next = [...bullets];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-slate-700">{label}</span>
        <span className="text-[11px] text-slate-400">Action verb + metric</span>
      </div>

      <div className="space-y-2">
        {bullets.map((bullet, index) => (
          <div key={index} className="group flex items-start gap-1.5">
            <span
              aria-hidden="true"
              className="mt-3.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
            />
            <textarea
              value={bullet}
              onChange={(e) => updateBullet(index, e.target.value)}
              rows={2}
              placeholder={placeholder}
              aria-label={`Bullet ${index + 1}`}
              className="min-h-[60px] flex-1 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 shadow-xs transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="flex shrink-0 flex-col gap-0.5 pt-0.5">
              <button
                type="button"
                onClick={() => moveBullet(index, -1)}
                disabled={index === 0}
                aria-label="Move bullet up"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveBullet(index, 1)}
                disabled={index === bullets.length - 1}
                aria-label="Move bullet down"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeBullet(index)}
                aria-label="Remove bullet"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addBullet}
        className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-400 hover:bg-indigo-50/60 hover:text-indigo-700 active:bg-indigo-50"
      >
        <Plus className="h-3.5 w-3.5" />
        Add Bullet Point
      </button>
    </div>
  );
}
