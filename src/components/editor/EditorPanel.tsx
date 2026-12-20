import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  Briefcase,
  ChevronDown,
  FolderGit2,
  GraduationCap,
  ListPlus,
  TextQuote,
  User,
  Wrench,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useResumeStore } from '../../store/useResumeStore';
import { ResumeDocumentModel, type SectionId } from '../../domain';
import { TextArea } from '../common/FormFields';
import { AddSectionCard } from './AddSectionCard';
import { CustomSectionForm } from './CustomSectionForm';
import { EducationForm } from './EducationForm';
import { ExperienceForm } from './ExperienceForm';
import { PersonalInfoForm } from './PersonalInfoForm';
import { ProjectsForm } from './ProjectsForm';
import { SkillsForm } from './SkillsForm';
import { SortableAccordion } from './SortableAccordion';

export function EditorPanel() {
  const resume = useResumeStore((s) => s.resume);
  const resumeModel = new ResumeDocumentModel(resume);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const removeSection = useResumeStore((s) => s.removeSection);

  const [personalOpen, setPersonalOpen] = useState(true);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 140, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = resume.settings.sectionOrder.indexOf(active.id as SectionId);
    const newIndex = resume.settings.sectionOrder.indexOf(over.id as SectionId);
    if (oldIndex === -1 || newIndex === -1) return;
    reorderSections(arrayMove(resume.settings.sectionOrder, oldIndex, newIndex));
  };

  const toggleSection = (id: SectionId) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getSectionIcon = (id: SectionId): ReactNode => {
    switch (id) {
      case 'summary':
        return <TextQuote className="h-4 w-4" />;
      case 'experience':
        return <Briefcase className="h-4 w-4" />;
      case 'projects':
        return <FolderGit2 className="h-4 w-4" />;
      case 'education':
        return <GraduationCap className="h-4 w-4" />;
      case 'skills':
        return <Wrench className="h-4 w-4" />;
      default:
        return <ListPlus className="h-4 w-4" />;
    }
  };

  const getSectionBadge = (id: SectionId): string | undefined => {
    switch (id) {
      case 'summary':
        return resume.personalInfo.summary.trim() ? 'Added' : undefined;
      case 'experience':
        return resume.experience.length > 0 ? String(resume.experience.length) : undefined;
      case 'projects':
        return resume.projects.length > 0 ? String(resume.projects.length) : undefined;
      case 'education':
        return resume.education.length > 0 ? String(resume.education.length) : undefined;
      case 'skills':
        return resume.skills.length > 0 ? String(resume.skills.length) : undefined;
      default: {
        const custom = resume.customSections.find((s) => s.id === id);
        return custom && custom.entries.length > 0 ? String(custom.entries.length) : undefined;
      }
    }
  };

  const renderSectionBody = (id: SectionId): ReactNode => {
    switch (id) {
      case 'summary':
        return (
          <div>
            <div className="mb-1.5 flex items-baseline justify-between">
              <label
                htmlFor="pi-summary"
                className="text-xs font-semibold tracking-wide text-slate-700"
              >
                Summary Statement
              </label>
              <span className="text-[11px] text-slate-400">
                {resume.personalInfo.summary.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
            <TextArea
              id="pi-summary"
              value={resume.personalInfo.summary}
              onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
              rows={4}
              placeholder="Write 2–3 focused sentences highlighting your experience, specialties, and impact."
            />
          </div>
        );
      case 'experience':
        return <ExperienceForm />;
      case 'projects':
        return <ProjectsForm />;
      case 'education':
        return <EducationForm />;
      case 'skills':
        return <SkillsForm />;
      default:
        return <CustomSectionForm sectionId={id} />;
    }
  };

  return (
    <div className="space-y-3">
      {/* Static Personal Info Accordion */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <button
          type="button"
          onClick={() => setPersonalOpen((prev) => !prev)}
          aria-expanded={personalOpen}
          className="flex min-h-14 w-full items-center gap-2.5 px-3.5 py-2 text-left transition-colors hover:bg-slate-50 active:bg-slate-100"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              personalOpen ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <User className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-bold text-slate-900">Personal Info</h2>
            <p className="truncate text-xs text-slate-500">
              {resume.personalInfo.fullName || 'Name, contact details, and links'}
            </p>
          </div>
          <ChevronDown
            className={`h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200 ${
              personalOpen ? 'rotate-180 text-indigo-600' : ''
            }`}
          />
        </button>
        {personalOpen ? (
          <div className="border-t border-slate-100 bg-slate-50/40 px-3.5 py-4 sm:px-4">
            <PersonalInfoForm />
          </div>
        ) : null}
      </section>

      {/* Drag-and-drop reorderable section header hint */}
      <div className="flex items-center justify-between px-1 pt-1">
        <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Resume Sections
        </span>
        <span className="text-[11px] text-slate-400">Drag · Hide · Remove</span>
      </div>

      {/* Sortable Accordions */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={resume.settings.sectionOrder}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {resume.settings.sectionOrder.map((sectionId) => {
              const isHidden = resume.settings.hiddenSections.includes(sectionId);
              return (
                <SortableAccordion
                  key={sectionId}
                  id={sectionId}
                  title={resumeModel.getSectionLabel(sectionId)}
                  subtitle={resumeModel.getSectionDescription(sectionId)}
                  icon={getSectionIcon(sectionId)}
                  badge={getSectionBadge(sectionId)}
                  isOpen={Boolean(openSections[sectionId])}
                  isHidden={isHidden}
                  onToggleOpen={() => toggleSection(sectionId)}
                  onToggleVisibility={() => toggleSectionVisibility(sectionId)}
                  onRemove={() => removeSection(sectionId)}
                >
                  {renderSectionBody(sectionId)}
                </SortableAccordion>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      {resume.settings.sectionOrder.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          All sections removed. Tap <strong>Add Section</strong> below to add one back or create a custom section.
        </div>
      ) : null}

      {/* Add / Restore Section Picker */}
      <div className="pt-1">
        <AddSectionCard
          onAdded={(newId) => setOpenSections((prev) => ({ ...prev, [newId]: true }))}
        />
      </div>
    </div>
  );
}
