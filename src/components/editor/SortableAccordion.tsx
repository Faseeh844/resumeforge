import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Eye, EyeOff, GripVertical, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SectionId } from '../../domain';

interface SortableAccordionProps {
  id: SectionId;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  badge?: string;
  isOpen: boolean;
  isHidden: boolean;
  onToggleOpen: () => void;
  onToggleVisibility: () => void;
  onRemove: () => void;
  children: ReactNode;
}

export function SortableAccordion({
  id,
  title,
  subtitle,
  icon,
  badge,
  isOpen,
  isHidden,
  onToggleOpen,
  onToggleVisibility,
  onRemove,
  children,
}: SortableAccordionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
        isDragging
          ? 'border-indigo-400 shadow-xl shadow-indigo-900/15 ring-2 ring-indigo-500/20'
          : isHidden
            ? 'border-slate-200/80 bg-slate-50/70'
            : 'border-slate-200 shadow-xs'
      }`}
    >
      <div className="flex min-h-14 items-center gap-0.5 px-1.5 py-1.5 sm:px-2">
        {/* Touch-friendly drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${title}`}
          className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing active:bg-slate-200 sm:w-9"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        {/* Accordion toggle */}
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 sm:gap-2.5"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isHidden
                ? 'bg-slate-200/70 text-slate-400'
                : isOpen
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2
                className={`truncate text-sm font-bold ${
                  isHidden ? 'text-slate-400 line-through' : 'text-slate-900'
                }`}
              >
                {title}
              </h2>
              {badge ? (
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {badge}
                </span>
              ) : null}
            </div>
            {subtitle ? (
              <p className="truncate text-xs text-slate-500">{subtitle}</p>
            ) : null}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-indigo-600' : ''
            }`}
          />
        </button>

        {/* Visibility toggle */}
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={isHidden ? `Show ${title} on resume` : `Hide ${title} from resume`}
          aria-pressed={!isHidden}
          title={isHidden ? 'Hidden on PDF (click to show)' : 'Visible on PDF (click to hide)'}
          className={`flex h-10 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
            isHidden
              ? 'text-slate-400 hover:bg-slate-200/60 hover:text-slate-700'
              : 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600'
          }`}
        >
          {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>

        {/* Remove section */}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title} section`}
          title={`Remove ${title} section`}
          className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {isOpen ? (
        <div className="border-t border-slate-100 bg-slate-50/40 px-3.5 py-4 sm:px-4">
          {isHidden ? (
            <div className="mb-3 rounded-xl border border-amber-200/80 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              This section is currently hidden from your exported PDF. Tap the eye icon to show it again.
            </div>
          ) : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}
