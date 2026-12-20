import { Plus, Trash2, X } from 'lucide-react';
import { Fragment, useState } from 'react';
import { ResumeDocumentModel, type ResumeData, type SectionId } from '../../domain';
import { useResumeStore } from '../../store/useResumeStore';
import { AutoTextarea, InlineSpanInput } from './InlineFields';
import { CLASSIC_SCALE, MODERN_SCALE, US_LETTER_HEIGHT_PT, US_LETTER_WIDTH_PT } from './pdfStyles';

interface ResumeSheetPreviewProps {
  data: ResumeData;
}

/**
 * Interactive, direct-editable US Letter resume sheet that mirrors the exact
 * spacing, lines, and font hierarchy of ClassicTemplate / ModernTemplate.
 * Every click edits the Zustand store directly; PDF export ALWAYS uses
 * @react-pdf/renderer for real selectable-text PDFs.
 */
export function ResumeSheetPreview({ data }: ResumeSheetPreviewProps) {
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const addExperience = useResumeStore((s) => s.addExperience);
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const removeExperience = useResumeStore((s) => s.removeExperience);
  const addProject = useResumeStore((s) => s.addProject);
  const updateProject = useResumeStore((s) => s.updateProject);
  const removeProject = useResumeStore((s) => s.removeProject);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const removeEducation = useResumeStore((s) => s.removeEducation);
  const addSkillGroup = useResumeStore((s) => s.addSkillGroup);
  const updateSkillGroup = useResumeStore((s) => s.updateSkillGroup);
  const removeSkillGroup = useResumeStore((s) => s.removeSkillGroup);
  const updateCustomSectionTitle = useResumeStore((s) => s.updateCustomSectionTitle);
  const addCustomEntry = useResumeStore((s) => s.addCustomEntry);
  const updateCustomEntry = useResumeStore((s) => s.updateCustomEntry);
  const removeCustomEntry = useResumeStore((s) => s.removeCustomEntry);
  const removeSection = useResumeStore((s) => s.removeSection);

  const [focusTarget, setFocusTarget] = useState<{ key: string; token: number } | null>(null);
  const [activeSkillEdit, setActiveSkillEdit] = useState<{ id: string; text: string } | null>(null);

  const { personalInfo, experience, projects, education, skills, settings } = data;
  const isModern = settings.template === 'modern';
  const s = isModern ? MODERN_SCALE[settings.fontSize] : CLASSIC_SCALE[settings.fontSize];
  const accent = settings.accentColor || (isModern ? '#3730a3' : '#1e293b');
  const orderedSections = new ResumeDocumentModel(data).getOrderedUnHiddenSections();
  const layoutKey = `${settings.template}-${settings.fontSize}`;

  const scale = 1.18;
  const px = (pt: number) => Math.round(pt * scale * 10) / 10;
  const pageWidthPx = Math.round(US_LETTER_WIDTH_PT * scale);
  const pageHeightPx = Math.round(US_LETTER_HEIGHT_PT * scale);

  const triggerFocus = (key: string) => {
    setFocusTarget({ key, token: Date.now() });
  };

  const getFocusToken = (key: string) =>
    focusTarget?.key === key ? focusTarget.token : undefined;

  const updateBullet = (
    kind: 'experience' | 'projects',
    itemId: string,
    bullets: string[],
    idx: number,
    value: string
  ) => {
    const next = [...bullets];
    next[idx] = value;
    if (kind === 'experience') updateExperience(itemId, { bullets: next });
    else updateProject(itemId, { bullets: next });
  };

  const insertBulletAfter = (
    kind: 'experience' | 'projects',
    itemId: string,
    bullets: string[],
    idx: number
  ) => {
    const next = [...bullets];
    next.splice(idx + 1, 0, '');
    if (kind === 'experience') updateExperience(itemId, { bullets: next });
    else updateProject(itemId, { bullets: next });
    triggerFocus(`${kind}-${itemId}-${idx + 1}`);
  };

  const deleteBulletAt = (
    kind: 'experience' | 'projects',
    itemId: string,
    bullets: string[],
    idx: number
  ) => {
    if (bullets.length <= 1) {
      if (kind === 'experience') updateExperience(itemId, { bullets: [''] });
      else updateProject(itemId, { bullets: [''] });
      return;
    }
    const next = bullets.filter((_, i) => i !== idx);
    if (kind === 'experience') updateExperience(itemId, { bullets: next });
    else updateProject(itemId, { bullets: next });
    if (idx > 0) {
      triggerFocus(`${kind}-${itemId}-${idx - 1}`);
    }
  };

  const commitSkillText = (groupId: string, text: string) => {
    const items = text
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    updateSkillGroup(groupId, { items });
  };

  const renderSectionTitle = (
    sectionId: SectionId,
    classicLabel: string,
    modernLabel: string,
    editableTitle?: { value: string; onChange: (val: string) => void }
  ) => {
    const removeBtn = (
      <button
        type="button"
        onClick={() => removeSection(sectionId)}
        title={`Remove ${classicLabel} section`}
        aria-label={`Remove ${classicLabel} section`}
        className="ml-2 inline-flex h-5 shrink-0 items-center gap-0.5 rounded px-1 font-sans text-[10px] font-medium text-slate-400 opacity-0 transition-all group-hover/section:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
      >
        <Trash2 className="h-3 w-3" />
        <span className="hidden sm:inline">Remove</span>
      </button>
    );

    if (isModern) {
      return (
        <div
          className="flex items-center"
          style={{ gap: px(8), marginBottom: px(7) }}
        >
          <span
            className="inline-block shrink-0 rounded-[1px]"
            style={{
              width: 3.5,
              height: px(s.sectionTitle),
              backgroundColor: accent,
            }}
          />
          {editableTitle ? (
            <div className="relative inline-grid shrink-0 items-center">
              <span
                aria-hidden="true"
                className="invisible whitespace-pre px-[3px] font-bold uppercase"
                style={{
                  fontSize: px(s.sectionTitle),
                  letterSpacing: '0.1em',
                  lineHeight: 1.1,
                  gridArea: '1 / 1',
                }}
              >
                {editableTitle.value || 'SECTION TITLE'}
              </span>
              <input
                type="text"
                value={editableTitle.value}
                onChange={(e) => editableTitle.onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
                placeholder="SECTION TITLE"
                aria-label="Section title"
                spellCheck={false}
                className="doc-inline-field font-bold uppercase"
                style={{
                  fontSize: px(s.sectionTitle),
                  color: accent,
                  letterSpacing: '0.1em',
                  lineHeight: 1.1,
                  gridArea: '1 / 1',
                  width: '100%',
                }}
              />
            </div>
          ) : (
            <h3
              className="shrink-0 font-bold uppercase"
              style={{
                fontSize: px(s.sectionTitle),
                color: accent,
                letterSpacing: '0.1em',
                lineHeight: 1.1,
              }}
            >
              {modernLabel}
            </h3>
          )}
          <span className="h-[1px] flex-1 bg-slate-300" />
          {removeBtn}
        </div>
      );
    }

    return (
      <div
        className="flex items-center justify-between"
        style={{
          borderBottom: `1.2px solid ${accent}`,
          paddingBottom: px(3.5),
          marginBottom: px(7),
        }}
      >
        {editableTitle ? (
          <InlineSpanInput
            value={editableTitle.value}
            onChange={editableTitle.onChange}
            placeholder="SECTION TITLE"
            ariaLabel="Section title"
            className="flex-1 font-bold uppercase"
            style={{
              fontSize: px(s.sectionTitle),
              color: '#0f172a',
              letterSpacing: '0.09em',
              lineHeight: 1.15,
              width: '100%',
            }}
          />
        ) : (
          <h3
            className="font-bold uppercase"
            style={{
              fontSize: px(s.sectionTitle),
              color: '#0f172a',
              letterSpacing: '0.09em',
              lineHeight: 1.15,
            }}
          >
            {classicLabel}
          </h3>
        )}
        {removeBtn}
      </div>
    );
  };

  const contactDefs: {
    key: 'location' | 'email' | 'phone' | 'website' | 'linkedin' | 'github';
    placeholder: string;
    isLink?: boolean;
  }[] = isModern
    ? [
        { key: 'email', placeholder: 'email@example.com', isLink: true },
        { key: 'phone', placeholder: '+1 (555) 000-0000' },
        { key: 'location', placeholder: 'City, Country' },
        { key: 'website', placeholder: 'website.dev', isLink: true },
        { key: 'linkedin', placeholder: 'linkedin.com/in/you', isLink: true },
        { key: 'github', placeholder: 'github.com/you', isLink: true },
      ]
    : [
        { key: 'location', placeholder: 'City, Country' },
        { key: 'email', placeholder: 'email@example.com', isLink: true },
        { key: 'phone', placeholder: '+1 (555) 000-0000' },
        { key: 'website', placeholder: 'website.dev', isLink: true },
        { key: 'linkedin', placeholder: 'linkedin.com/in/you', isLink: true },
        { key: 'github', placeholder: 'github.com/you', isLink: true },
      ];

  const renderAddButton = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="mt-1 hidden items-center gap-1 rounded-md border border-dashed border-indigo-200 bg-indigo-50/50 px-2 py-0.5 font-sans text-[10px] font-semibold text-indigo-600 transition-colors group-hover/section:inline-flex hover:border-indigo-400 hover:bg-indigo-50 focus:inline-flex"
    >
      <Plus className="h-3 w-3" />
      {label}
    </button>
  );

  const renderSection = (sectionId: SectionId, isLastSection: boolean) => {
    const marginBottom = isLastSection ? 0 : px(s.sectionGap);

    switch (sectionId) {
      case 'summary':
        return (
          <section
            key="summary"
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle('summary', 'Professional Summary', 'Summary')}
            <AutoTextarea
              value={personalInfo.summary}
              onChange={(summary) => updatePersonalInfo({ summary })}
              placeholder="Click to write a brief 2–3 sentence summary of your experience and strengths..."
              ariaLabel="Professional summary"
              layoutKey={layoutKey}
              style={{
                fontSize: px(s.body),
                lineHeight: s.lineHeight,
                color: isModern ? '#334155' : '#1f2937',
              }}
            />
          </section>
        );

      case 'experience':
        return (
          <section
            key="experience"
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle('experience', 'Work Experience', 'Experience')}
            <div>
              {experience.map((item, idx) => {
                const bullets = item.bullets.length > 0 ? item.bullets : [''];
                return (
                  <div
                    key={item.id}
                    className="group/item relative"
                    style={{
                      marginBottom: idx === experience.length - 1 ? 0 : px(s.itemGap),
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => removeExperience(item.id)}
                      title="Remove position"
                      aria-label={`Remove ${item.role || 'position'}`}
                      className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-all group-hover/item:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>

                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <InlineSpanInput
                          value={item.role}
                          onChange={(role) => updateExperience(item.id, { role })}
                          placeholder="Job Title"
                          ariaLabel="Experience job title"
                          className="w-full font-bold text-slate-900"
                          style={{
                            fontSize: px(s.itemTitle),
                            lineHeight: 1.25,
                            width: '100%',
                          }}
                        />
                      </div>
                      <div
                        className={`flex shrink-0 items-baseline gap-1 ${
                          isModern ? 'font-bold text-slate-500' : 'text-slate-700'
                        }`}
                        style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                      >
                        <InlineSpanInput
                          value={item.startDate}
                          onChange={(startDate) => updateExperience(item.id, { startDate })}
                          placeholder="Start"
                          ariaLabel="Experience start date"
                          align="right"
                        />
                        <span className="select-none text-slate-400">–</span>
                        <InlineSpanInput
                          value={item.current ? 'Present' : item.endDate}
                          onChange={(val) =>
                            updateExperience(item.id, {
                              endDate: val,
                              current: val.trim().toLowerCase() === 'present',
                            })
                          }
                          placeholder="End"
                          ariaLabel="Experience end date"
                          align="left"
                        />
                      </div>
                    </div>

                    <div
                      className="flex items-baseline justify-between gap-3"
                      style={{ marginTop: px(1.5) }}
                    >
                      <div className="min-w-0 flex-1">
                        <InlineSpanInput
                          value={item.company}
                          onChange={(company) => updateExperience(item.id, { company })}
                          placeholder="Company Name"
                          ariaLabel="Company name"
                          className={isModern ? 'font-bold text-slate-600' : 'italic text-slate-700'}
                          style={{
                            fontSize: px(s.small),
                            lineHeight: 1.25,
                            width: '100%',
                          }}
                        />
                      </div>
                      <div className="shrink-0">
                        <InlineSpanInput
                          value={item.location}
                          onChange={(location) => updateExperience(item.id, { location })}
                          placeholder="Location"
                          ariaLabel="Experience location"
                          align="right"
                          className={isModern ? 'text-slate-500' : 'italic text-slate-700'}
                          style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                        />
                      </div>
                    </div>

                    <ul style={{ marginTop: px(4) }}>
                      {bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="group/bullet relative flex items-start"
                          style={{
                            paddingLeft: px(isModern ? 3 : 4),
                            marginBottom: bIdx === bullets.length - 1 ? 0 : px(s.bulletGap),
                            fontSize: px(s.body),
                            lineHeight: s.lineHeight,
                            color: isModern ? '#334155' : '#1f2937',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="shrink-0 select-none"
                            style={{
                              width: px(isModern ? 10 : 11),
                              color: isModern ? accent : '#374151',
                              fontWeight: isModern ? 700 : 400,
                            }}
                          >
                            •
                          </span>
                          <div className="min-w-0 flex-1">
                            <AutoTextarea
                              value={bullet}
                              onChange={(val) =>
                                updateBullet('experience', item.id, bullets, bIdx, val)
                              }
                              onEnter={() =>
                                insertBulletAfter('experience', item.id, bullets, bIdx)
                              }
                              onBackspaceEmpty={() =>
                                deleteBulletAt('experience', item.id, bullets, bIdx)
                              }
                              focusToken={getFocusToken(`experience-${item.id}-${bIdx}`)}
                              placeholder="Describe your achievement (Enter for new bullet)..."
                              ariaLabel={`Experience bullet ${bIdx + 1}`}
                              layoutKey={layoutKey}
                            />
                          </div>
                          {bullets.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => deleteBulletAt('experience', item.id, bullets, bIdx)}
                              title="Remove bullet"
                              aria-label="Remove bullet"
                              className="ml-1 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-opacity group-hover/bullet:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          ) : null}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() =>
                        insertBulletAfter('experience', item.id, bullets, bullets.length - 1)
                      }
                      className="mt-0.5 ml-3 hidden items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[10px] font-medium text-indigo-600 group-hover/item:inline-flex hover:bg-indigo-50 focus:inline-flex"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      Add bullet
                    </button>
                  </div>
                );
              })}
            </div>
            {renderAddButton('Add position', () => addExperience())}
          </section>
        );

      case 'projects':
        return (
          <section
            key="projects"
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle('projects', 'Projects', 'Projects')}
            <div>
              {projects.map((item, idx) => {
                const bullets = item.bullets.length > 0 ? item.bullets : [''];
                return (
                  <div
                    key={item.id}
                    className="group/item relative"
                    style={{
                      marginBottom: idx === projects.length - 1 ? 0 : px(s.itemGap),
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => removeProject(item.id)}
                      title="Remove project"
                      aria-label={`Remove ${item.name || 'project'}`}
                      className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-all group-hover/item:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>

                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <InlineSpanInput
                          value={item.name}
                          onChange={(name) => updateProject(item.id, { name })}
                          placeholder="Project Name"
                          ariaLabel="Project name"
                          className="w-full font-bold text-slate-900"
                          style={{
                            fontSize: px(s.itemTitle),
                            lineHeight: 1.25,
                            width: '100%',
                          }}
                        />
                      </div>
                      <div className="shrink-0">
                        <InlineSpanInput
                          value={item.link}
                          onChange={(link) => updateProject(item.id, { link })}
                          placeholder="project-link.com"
                          ariaLabel="Project link"
                          align="right"
                          className={isModern ? 'font-bold' : ''}
                          style={{
                            fontSize: px(s.small),
                            lineHeight: 1.25,
                            color: accent,
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ marginTop: px(1.5) }}>
                      <InlineSpanInput
                        value={item.techStack}
                        onChange={(techStack) => updateProject(item.id, { techStack })}
                        placeholder="Tech stack (e.g., React, TypeScript, Tailwind CSS)"
                        ariaLabel="Project tech stack"
                        className="italic"
                        style={{
                          fontSize: px(s.small),
                          lineHeight: 1.25,
                          color: isModern ? '#64748b' : '#374151',
                          width: '100%',
                        }}
                      />
                    </div>

                    <ul style={{ marginTop: px(4) }}>
                      {bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="group/bullet relative flex items-start"
                          style={{
                            paddingLeft: px(isModern ? 3 : 4),
                            marginBottom: bIdx === bullets.length - 1 ? 0 : px(s.bulletGap),
                            fontSize: px(s.body),
                            lineHeight: s.lineHeight,
                            color: isModern ? '#334155' : '#1f2937',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="shrink-0 select-none"
                            style={{
                              width: px(isModern ? 10 : 11),
                              color: isModern ? accent : '#374151',
                              fontWeight: isModern ? 700 : 400,
                            }}
                          >
                            •
                          </span>
                          <div className="min-w-0 flex-1">
                            <AutoTextarea
                              value={bullet}
                              onChange={(val) =>
                                updateBullet('projects', item.id, bullets, bIdx, val)
                              }
                              onEnter={() =>
                                insertBulletAfter('projects', item.id, bullets, bIdx)
                              }
                              onBackspaceEmpty={() =>
                                deleteBulletAt('projects', item.id, bullets, bIdx)
                              }
                              focusToken={getFocusToken(`projects-${item.id}-${bIdx}`)}
                              placeholder="Describe what you built and its impact..."
                              ariaLabel={`Project bullet ${bIdx + 1}`}
                              layoutKey={layoutKey}
                            />
                          </div>
                          {bullets.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => deleteBulletAt('projects', item.id, bullets, bIdx)}
                              title="Remove bullet"
                              aria-label="Remove bullet"
                              className="ml-1 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-opacity group-hover/bullet:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          ) : null}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() =>
                        insertBulletAfter('projects', item.id, bullets, bullets.length - 1)
                      }
                      className="mt-0.5 ml-3 hidden items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[10px] font-medium text-indigo-600 group-hover/item:inline-flex hover:bg-indigo-50 focus:inline-flex"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      Add bullet
                    </button>
                  </div>
                );
              })}
            </div>
            {renderAddButton('Add project', () => addProject())}
          </section>
        );

      case 'education':
        return (
          <section
            key="education"
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle('education', 'Education', 'Education')}
            <div>
              {education.map((item, idx) => (
                <div
                  key={item.id}
                  className="group/item relative"
                  style={{
                    marginBottom: idx === education.length - 1 ? 0 : px(s.itemGap),
                  }}
                >
                  <button
                    type="button"
                    onClick={() => removeEducation(item.id)}
                    title="Remove education"
                    aria-label={`Remove ${item.institution || 'education'}`}
                    className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-all group-hover/item:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>

                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <InlineSpanInput
                        value={item.institution}
                        onChange={(institution) => updateEducation(item.id, { institution })}
                        placeholder="Institution Name"
                        ariaLabel="Institution name"
                        className="w-full font-bold text-slate-900"
                        style={{
                          fontSize: px(s.itemTitle),
                          lineHeight: 1.25,
                          width: '100%',
                        }}
                      />
                    </div>
                    <div
                      className={`flex shrink-0 items-baseline gap-1 ${
                        isModern ? 'font-bold text-slate-500' : 'text-slate-700'
                      }`}
                      style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                    >
                      <InlineSpanInput
                        value={item.startDate}
                        onChange={(startDate) => updateEducation(item.id, { startDate })}
                        placeholder="Start"
                        ariaLabel="Education start date"
                        align="right"
                      />
                      <span className="select-none text-slate-400">–</span>
                      <InlineSpanInput
                        value={item.endDate}
                        onChange={(endDate) => updateEducation(item.id, { endDate })}
                        placeholder="End"
                        ariaLabel="Education end date"
                        align="left"
                      />
                    </div>
                  </div>

                  <div
                    className="flex items-baseline justify-between gap-3"
                    style={{ marginTop: px(1.5) }}
                  >
                    <div
                      className={`flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 ${
                        isModern ? 'font-bold text-slate-600' : 'italic text-slate-700'
                      }`}
                      style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                    >
                      <InlineSpanInput
                        value={item.degree}
                        onChange={(degree) => updateEducation(item.id, { degree })}
                        placeholder="Degree / Program"
                        ariaLabel="Degree"
                      />
                      <span className="inline-flex items-baseline gap-1">
                        <span className="text-slate-400">· GPA:</span>
                        <InlineSpanInput
                          value={item.gpa}
                          onChange={(gpa) => updateEducation(item.id, { gpa })}
                          placeholder="optional"
                          ariaLabel="GPA"
                        />
                      </span>
                    </div>
                    <div className="shrink-0">
                      <InlineSpanInput
                        value={item.location}
                        onChange={(location) => updateEducation(item.id, { location })}
                        placeholder="Location"
                        ariaLabel="Education location"
                        align="right"
                        className={isModern ? 'text-slate-500' : 'italic text-slate-700'}
                        style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {renderAddButton('Add education', () => addEducation())}
          </section>
        );

      case 'skills':
        return (
          <section
            key="skills"
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle('skills', 'Skills', 'Skills')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: px(isModern ? 4.5 : 3.5) }}>
              {skills.map((group) => {
                const isEditingSkill = activeSkillEdit?.id === group.id;
                const draftValue = isEditingSkill ? activeSkillEdit.text : group.items.join(', ');
                return (
                  <div
                    key={group.id}
                    className={`group/item relative flex items-start ${
                      isModern ? '' : 'gap-1.5'
                    }`}
                    style={{
                      fontSize: px(s.body),
                      lineHeight: s.lineHeight,
                      gap: px(isModern ? 10 : 4),
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => removeSkillGroup(group.id)}
                      title="Remove skill group"
                      aria-label={`Remove ${group.category || 'skill group'}`}
                      className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-all group-hover/item:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>

                    {isModern ? (
                      <div className="shrink-0" style={{ width: px(118) }}>
                        <InlineSpanInput
                          value={group.category}
                          onChange={(category) => updateSkillGroup(group.id, { category })}
                          placeholder="Category"
                          ariaLabel="Skill category"
                          className="font-bold text-slate-900"
                          style={{ width: '100%' }}
                        />
                      </div>
                    ) : (
                      <div className="flex shrink-0 items-baseline">
                        <InlineSpanInput
                          value={group.category}
                          onChange={(category) => updateSkillGroup(group.id, { category })}
                          placeholder="Category"
                          ariaLabel="Skill category"
                          className="font-bold text-slate-900"
                        />
                        <span className="font-bold text-slate-900">:</span>
                      </div>
                    )}

                    <div
                      className="min-w-0 flex-1"
                      onFocusCapture={() => {
                        if (activeSkillEdit?.id !== group.id) {
                          setActiveSkillEdit({ id: group.id, text: group.items.join(', ') });
                        }
                      }}
                      onBlurCapture={() => setActiveSkillEdit(null)}
                    >
                      <AutoTextarea
                        value={draftValue}
                        onChange={(val) => {
                          setActiveSkillEdit({ id: group.id, text: val });
                          commitSkillText(group.id, val);
                        }}
                        onEnter={() => {
                          const active = document.activeElement;
                          if (active instanceof HTMLElement) active.blur();
                        }}
                        placeholder="Comma-separated skills (e.g., TypeScript, React, SQL)"
                        ariaLabel={`${group.category || 'Skill'} items`}
                        layoutKey={layoutKey}
                        style={{ color: isModern ? '#334155' : '#1f2937' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            {renderAddButton('Add skill category', () => addSkillGroup())}
          </section>
        );

      default: {
        const custom = data.customSections.find((sec) => sec.id === sectionId);
        if (!custom) return null;
        return (
          <section
            key={custom.id}
            className="group/section"
            style={{ marginBottom }}
          >
            {renderSectionTitle(custom.id, custom.title || 'Custom Section', custom.title || 'Custom Section', {
              value: custom.title,
              onChange: (title) => updateCustomSectionTitle(custom.id, title),
            })}
            <div>
              {custom.entries.map((entry, idx) => {
                const bullets = entry.bullets.length > 0 ? entry.bullets : [''];
                return (
                  <div
                    key={entry.id}
                    className="group/item relative"
                    style={{
                      marginBottom: idx === custom.entries.length - 1 ? 0 : px(s.itemGap),
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => removeCustomEntry(custom.id, entry.id)}
                      title="Remove entry"
                      aria-label={`Remove ${entry.title || 'entry'}`}
                      className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-all group-hover/item:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>

                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <InlineSpanInput
                          value={entry.title}
                          onChange={(title) =>
                            updateCustomEntry(custom.id, entry.id, { title })
                          }
                          placeholder="Title / Credential / Name"
                          ariaLabel="Entry title"
                          className="w-full font-bold text-slate-900"
                          style={{
                            fontSize: px(s.itemTitle),
                            lineHeight: 1.25,
                            width: '100%',
                          }}
                        />
                      </div>
                      <div className="shrink-0">
                        <InlineSpanInput
                          value={entry.date}
                          onChange={(date) =>
                            updateCustomEntry(custom.id, entry.id, { date })
                          }
                          placeholder="Date / Year"
                          ariaLabel="Entry date"
                          align="right"
                          className={isModern ? 'font-bold text-slate-500' : 'text-slate-700'}
                          style={{ fontSize: px(s.small), lineHeight: 1.25 }}
                        />
                      </div>
                    </div>

                    <div style={{ marginTop: px(1.5) }}>
                      <InlineSpanInput
                        value={entry.subtitle}
                        onChange={(subtitle) =>
                          updateCustomEntry(custom.id, entry.id, { subtitle })
                        }
                        placeholder="Subtitle / Organization / Level (optional)"
                        ariaLabel="Entry subtitle"
                        className={isModern ? 'font-bold text-slate-600' : 'italic text-slate-700'}
                        style={{
                          fontSize: px(s.small),
                          lineHeight: 1.25,
                          width: '100%',
                        }}
                      />
                    </div>

                    <ul style={{ marginTop: px(4) }}>
                      {bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="group/bullet relative flex items-start"
                          style={{
                            paddingLeft: px(isModern ? 3 : 4),
                            marginBottom: bIdx === bullets.length - 1 ? 0 : px(s.bulletGap),
                            fontSize: px(s.body),
                            lineHeight: s.lineHeight,
                            color: isModern ? '#334155' : '#1f2937',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="shrink-0 select-none"
                            style={{
                              width: px(isModern ? 10 : 11),
                              color: isModern ? accent : '#374151',
                              fontWeight: isModern ? 700 : 400,
                            }}
                          >
                            •
                          </span>
                          <div className="min-w-0 flex-1">
                            <AutoTextarea
                              value={bullet}
                              onChange={(val) => {
                                const next = [...bullets];
                                next[bIdx] = val;
                                updateCustomEntry(custom.id, entry.id, { bullets: next });
                              }}
                              onEnter={() => {
                                const next = [...bullets];
                                next.splice(bIdx + 1, 0, '');
                                updateCustomEntry(custom.id, entry.id, { bullets: next });
                                triggerFocus(`${custom.id}-${entry.id}-${bIdx + 1}`);
                              }}
                              onBackspaceEmpty={() => {
                                if (bullets.length <= 1) {
                                  updateCustomEntry(custom.id, entry.id, { bullets: [''] });
                                  return;
                                }
                                const next = bullets.filter((_, i) => i !== bIdx);
                                updateCustomEntry(custom.id, entry.id, { bullets: next });
                                if (bIdx > 0) triggerFocus(`${custom.id}-${entry.id}-${bIdx - 1}`);
                              }}
                              focusToken={getFocusToken(`${custom.id}-${entry.id}-${bIdx}`)}
                              placeholder="Optional detail or highlight..."
                              ariaLabel={`Custom bullet ${bIdx + 1}`}
                              layoutKey={layoutKey}
                            />
                          </div>
                          {bullets.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => {
                                const next = bullets.filter((_, i) => i !== bIdx);
                                updateCustomEntry(custom.id, entry.id, { bullets: next });
                              }}
                              title="Remove bullet"
                              aria-label="Remove bullet"
                              className="ml-1 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-sans text-slate-300 opacity-0 transition-opacity group-hover/bullet:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          ) : null}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...bullets, ''];
                        updateCustomEntry(custom.id, entry.id, { bullets: next });
                        triggerFocus(`${custom.id}-${entry.id}-${bullets.length}`);
                      }}
                      className="mt-0.5 ml-3 hidden items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[10px] font-medium text-indigo-600 group-hover/item:inline-flex hover:bg-indigo-50 focus:inline-flex"
                    >
                      <Plus className="h-2.5 w-2.5" />
                      Add bullet
                    </button>
                  </div>
                );
              })}
            </div>
            {renderAddButton('Add entry', () => addCustomEntry(custom.id))}
          </section>
        );
      }
    }
  };

  return (
    <article
      className="doc-sheet relative mx-auto w-full rounded-md bg-white shadow-xl ring-1 shadow-slate-900/10 ring-slate-200/90"
      style={{
        maxWidth: `${pageWidthPx}px`,
        minHeight: `${pageHeightPx}px`,
        padding: `${px(s.pagePaddingV)}px ${px(s.pagePaddingH)}px`,
        fontFamily: isModern
          ? '"Helvetica Neue", Helvetica, Arial, sans-serif'
          : 'Georgia, "Times New Roman", Times, serif',
      }}
    >
      {/* Header */}
      {isModern ? (
        <header
          className="group/header flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
          style={{
            borderBottom: `2.2px solid ${accent}`,
            paddingBottom: px(12),
            marginBottom: px(s.headerGap),
            gap: px(20),
          }}
        >
          <div className="min-w-0 flex-1 pt-0.5">
            <InlineSpanInput
              value={personalInfo.fullName}
              onChange={(fullName) => updatePersonalInfo({ fullName })}
              placeholder="Your Name"
              ariaLabel="Full name"
              className="font-bold tracking-tight text-slate-900"
              style={{
                fontSize: px(s.name),
                lineHeight: 1.15,
                marginBottom: px(5),
                width: '100%',
                display: 'block',
              }}
            />
            <InlineSpanInput
              value={personalInfo.jobTitle}
              onChange={(jobTitle) => updatePersonalInfo({ jobTitle })}
              placeholder="Job Title / Headline"
              ariaLabel="Job title"
              className="font-bold"
              style={{
                fontSize: px(s.title),
                lineHeight: 1.25,
                color: accent,
                width: '100%',
                display: 'block',
              }}
            />
          </div>

          <div
            className="flex shrink-0 flex-col sm:items-end"
            style={{
              fontSize: px(s.small),
              lineHeight: 1.38,
              color: '#475569',
              gap: px(2),
            }}
          >
            {contactDefs.map((field) => {
              const val = personalInfo[field.key];
              const isEmpty = !val.trim();
              return (
                <div
                  key={field.key}
                  className={isEmpty ? 'hidden group-hover/header:block focus-within:block' : ''}
                >
                  <InlineSpanInput
                    value={val}
                    onChange={(next) => updatePersonalInfo({ [field.key]: next })}
                    placeholder={`+ ${field.placeholder}`}
                    ariaLabel={field.key}
                    align="right"
                    style={field.isLink && !isEmpty ? { color: accent } : undefined}
                  />
                </div>
              );
            })}
          </div>
        </header>
      ) : (
        <header
          className="group/header text-center"
          style={{ marginBottom: px(s.headerGap) }}
        >
          <InlineSpanInput
            value={personalInfo.fullName}
            onChange={(fullName) => updatePersonalInfo({ fullName })}
            placeholder="Your Name"
            ariaLabel="Full name"
            align="center"
            className="font-bold text-slate-900"
            style={{
              fontSize: px(s.name),
              letterSpacing: '0.025em',
              lineHeight: 1.18,
              marginBottom: px(4),
              width: '100%',
              display: 'block',
            }}
          />
          <InlineSpanInput
            value={personalInfo.jobTitle}
            onChange={(jobTitle) => updatePersonalInfo({ jobTitle })}
            placeholder="Job Title / Headline"
            ariaLabel="Job title"
            align="center"
            className="italic text-slate-700"
            style={{
              fontSize: px(s.title),
              lineHeight: 1.25,
              marginBottom: px(6),
              width: '100%',
              display: 'block',
            }}
          />

          <div
            className="flex flex-wrap items-center justify-center gap-y-0.5 text-slate-700"
            style={{
              fontSize: px(s.small),
              lineHeight: 1.4,
            }}
          >
            {contactDefs.map((field) => {
              const val = personalInfo[field.key];
              const isEmpty = !val.trim();
              const visibleBefore = contactDefs
                .slice(0, contactDefs.indexOf(field))
                .some((d) => personalInfo[d.key].trim().length > 0);
              return (
                <Fragment key={field.key}>
                  {!isEmpty && visibleBefore ? (
                    <span
                      aria-hidden="true"
                      className="select-none text-slate-400"
                      style={{ margin: `0 ${px(6)}px` }}
                    >
                      |
                    </span>
                  ) : null}
                  <span
                    className={
                      isEmpty ? 'mx-1 hidden group-hover/header:inline focus-within:inline' : ''
                    }
                  >
                    <InlineSpanInput
                      value={val}
                      onChange={(next) => updatePersonalInfo({ [field.key]: next })}
                      placeholder={`+ ${field.placeholder}`}
                      ariaLabel={field.key}
                      align="center"
                      style={field.isLink && !isEmpty ? { color: accent } : undefined}
                    />
                  </span>
                </Fragment>
              );
            })}
          </div>
        </header>
      )}

      {/* Editable sections in user-configured order */}
      {orderedSections.map((id, idx) =>
        renderSection(id, idx === orderedSections.length - 1)
      )}
    </article>
  );
}
