import { create } from 'zustand';
import {
  ResumeDocumentModel,
  ResumeFactory,
  ResumeNormalizer,
  type BuiltInSectionId,
  type CustomSectionEntry,
  type EducationItem,
  type ExperienceItem,
  type PersonalInfo,
  type ProjectItem,
  type ResumeData,
  type ResumeSettings,
  type SectionId,
  type SkillGroup,
} from '../domain';
import { LocalStorageResumeRepository, type IResumeRepository } from '../repositories';

interface ResumeStoreState {
  resume: ResumeData;

  updatePersonalInfo: (patch: Partial<PersonalInfo>) => void;

  addExperience: () => string;
  updateExperience: (id: string, patch: Partial<Omit<ExperienceItem, 'id'>>) => void;
  removeExperience: (id: string) => void;
  moveExperience: (fromIndex: number, toIndex: number) => void;

  addProject: () => string;
  updateProject: (id: string, patch: Partial<Omit<ProjectItem, 'id'>>) => void;
  removeProject: (id: string) => void;
  moveProject: (fromIndex: number, toIndex: number) => void;

  addEducation: () => string;
  updateEducation: (id: string, patch: Partial<Omit<EducationItem, 'id'>>) => void;
  removeEducation: (id: string) => void;
  moveEducation: (fromIndex: number, toIndex: number) => void;

  addSkillGroup: () => string;
  updateSkillGroup: (id: string, patch: Partial<Omit<SkillGroup, 'id'>>) => void;
  removeSkillGroup: (id: string) => void;
  moveSkillGroup: (fromIndex: number, toIndex: number) => void;

  addBuiltInSection: (id: BuiltInSectionId) => void;
  addCustomSection: (title: string) => string;
  updateCustomSectionTitle: (sectionId: string, title: string) => void;
  addCustomEntry: (sectionId: string) => string;
  updateCustomEntry: (
    sectionId: string,
    entryId: string,
    patch: Partial<Omit<CustomSectionEntry, 'id'>>
  ) => void;
  removeCustomEntry: (sectionId: string, entryId: string) => void;
  moveCustomEntry: (sectionId: string, fromIndex: number, toIndex: number) => void;
  removeSection: (id: SectionId) => void;

  updateSettings: (patch: Partial<ResumeSettings>) => void;
  reorderSections: (nextOrder: SectionId[]) => void;
  toggleSectionVisibility: (id: SectionId) => void;

  loadSampleResume: () => void;
  resetResume: () => void;
  importResume: (raw: unknown) => boolean;
}

/**
 * Factory creating the Zustand store backed by an injected IResumeRepository.
 * All state transitions are delegated to the immutable ResumeDocumentModel domain class.
 */
export function createResumeStore(repository: IResumeRepository) {
  const initialResume = repository.load() ?? ResumeFactory.createSample();

  return create<ResumeStoreState>()((set, get) => {
    const commit = (next: ResumeData) => {
      repository.save(next);
      set({ resume: next });
    };

    const model = () => new ResumeDocumentModel(get().resume);

    return {
      resume: initialResume,

      updatePersonalInfo: (patch) => commit(model().updatePersonalInfo(patch)),

      addExperience: () => {
        const result = model().addExperience();
        commit(result.data);
        return result.id;
      },
      updateExperience: (id, patch) => commit(model().updateExperience(id, patch)),
      removeExperience: (id) => commit(model().removeExperience(id)),
      moveExperience: (from, to) => commit(model().moveExperience(from, to)),

      addProject: () => {
        const result = model().addProject();
        commit(result.data);
        return result.id;
      },
      updateProject: (id, patch) => commit(model().updateProject(id, patch)),
      removeProject: (id) => commit(model().removeProject(id)),
      moveProject: (from, to) => commit(model().moveProject(from, to)),

      addEducation: () => {
        const result = model().addEducation();
        commit(result.data);
        return result.id;
      },
      updateEducation: (id, patch) => commit(model().updateEducation(id, patch)),
      removeEducation: (id) => commit(model().removeEducation(id)),
      moveEducation: (from, to) => commit(model().moveEducation(from, to)),

      addSkillGroup: () => {
        const result = model().addSkillGroup();
        commit(result.data);
        return result.id;
      },
      updateSkillGroup: (id, patch) => commit(model().updateSkillGroup(id, patch)),
      removeSkillGroup: (id) => commit(model().removeSkillGroup(id)),
      moveSkillGroup: (from, to) => commit(model().moveSkillGroup(from, to)),

      addBuiltInSection: (id) => commit(model().addBuiltInSection(id)),
      addCustomSection: (title) => {
        const result = model().addCustomSection(title);
        commit(result.data);
        return result.id;
      },
      updateCustomSectionTitle: (sectionId, title) =>
        commit(model().updateCustomSectionTitle(sectionId, title)),
      addCustomEntry: (sectionId) => {
        const result = model().addCustomEntry(sectionId);
        commit(result.data);
        return result.id;
      },
      updateCustomEntry: (sectionId, entryId, patch) =>
        commit(model().updateCustomEntry(sectionId, entryId, patch)),
      removeCustomEntry: (sectionId, entryId) =>
        commit(model().removeCustomEntry(sectionId, entryId)),
      moveCustomEntry: (sectionId, from, to) =>
        commit(model().moveCustomEntry(sectionId, from, to)),
      removeSection: (id) => commit(model().removeSection(id)),

      updateSettings: (patch) => commit(model().updateSettings(patch)),
      reorderSections: (nextOrder) => commit(model().reorderSections(nextOrder)),
      toggleSectionVisibility: (id) => commit(model().toggleSectionVisibility(id)),

      loadSampleResume: () => commit(ResumeFactory.createSample()),
      resetResume: () => {
        repository.clear();
        set({ resume: ResumeFactory.createEmpty() });
      },
      importResume: (raw) => {
        const normalized = ResumeNormalizer.normalize(raw);
        if (!normalized) return false;
        commit(normalized);
        return true;
      },
    };
  });
}

export const resumeRepository = new LocalStorageResumeRepository();
export const useResumeStore = createResumeStore(resumeRepository);
