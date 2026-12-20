import { Eye, Palette, PenSquare } from 'lucide-react';

export type ActiveTab = 'edit' | 'style' | 'preview';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
}

const TABS: { id: ActiveTab; label: string; icon: typeof PenSquare }[] = [
  { id: 'edit', label: 'Edit', icon: PenSquare },
  { id: 'style', label: 'Style', icon: Palette },
  { id: 'preview', label: 'Preview', icon: Eye },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Resume builder navigation"
      className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-3 px-2 pt-1.5">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 transition-colors ${
                isActive
                  ? 'text-indigo-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 active:bg-slate-100'
              }`}
            >
              {isActive ? (
                <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-indigo-600" />
              ) : null}
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
