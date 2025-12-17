import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CVData, INITIAL_CV_DATA } from '../../types'

interface ResumeState {
  // Current CV data
  cvData: CVData
  
  // UI state
  isBuilderMode: boolean
  hasPaid: boolean
  currentTemplate: string
  
  // Form state
  isDirty: boolean
  lastSaved: Date | null
  
  // Actions
  updateCVData: (data: Partial<CVData>) => void
  resetCVData: () => void
  setBuilderMode: (mode: boolean) => void
  setPaidStatus: (status: boolean) => void
  setCurrentTemplate: (template: string) => void
  setDirty: (dirty: boolean) => void
  setLastSaved: (date: Date) => void
  
  // Specific update methods for better type safety
  updatePersonalInfo: (info: {
    fullName?: string
    cvTitle?: string
    mobile?: string
    email?: string
    location?: string
    objective?: string
    mission?: string
    goal?: string
  }) => void
  
  updateExperience: (index: number, experience: any) => void
  addExperience: (experience: any) => void
  removeExperience: (index: number) => void
  
  updateEducation: (index: number, education: any) => void
  addEducation: (education: any) => void
  removeEducation: (index: number) => void
  
  updateSkills: (skills: string[]) => void
  addSkill: (skill: string) => void
  removeSkill: (index: number) => void
  
  updateTools: (tools: string[]) => void
  addTool: (tool: string) => void
  removeTool: (index: number) => void
  
  updateTraining: (index: number, training: any) => void
  addTraining: (training: any) => void
  removeTraining: (index: number) => void
  
  updateReference: (index: number, reference: any) => void
  addReference: (reference: any) => void
  removeReference: (index: number) => void
  
  updateTheme: (theme: {
    themeColor?: string
    fontFamily?: string
    fullNameSize?: string
    cvTitleSize?: string
    contactInfoSize?: string
    footerTextSize?: string
  }) => void
  
  updateSectionTitles: (titles: {
    experienceTitle?: string
    educationTitle?: string
    skillsTitle?: string
    toolsTitle?: string
    referencesTitle?: string
  }) => void
  
  toggleSection: (section: 'toolsEnabled' | 'referencesEnabled', enabled: boolean) => void
  updateFooterQuote: (quote: string) => void
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      // Initial state
      cvData: INITIAL_CV_DATA,
      isBuilderMode: false,
      hasPaid: false,
      currentTemplate: 'modern',
      isDirty: false,
      lastSaved: null,

      // General update
      updateCVData: (data) => {
        set((state) => ({
          cvData: { ...state.cvData, ...data },
          isDirty: true
        }))
      },

      resetCVData: () => {
        set({
          cvData: INITIAL_CV_DATA,
          isDirty: false,
          lastSaved: null
        })
      },

      setBuilderMode: (mode) => set({ isBuilderMode: mode }),
      setPaidStatus: (status) => set({ hasPaid: status }),
      setCurrentTemplate: (template) => set({ currentTemplate: template }),
      setDirty: (dirty) => set({ isDirty: dirty }),
      setLastSaved: (date) => set({ lastSaved: date }),

      // Personal info updates
      updatePersonalInfo: (info) => {
        set((state) => ({
          cvData: { ...state.cvData, ...info },
          isDirty: true
        }))
      },

      // Experience management
      updateExperience: (index, experience) => {
        set((state) => {
          const newExperience = [...state.cvData.experience]
          newExperience[index] = experience
          return {
            cvData: { ...state.cvData, experience: newExperience },
            isDirty: true
          }
        })
      },

      addExperience: (experience) => {
        set((state) => ({
          cvData: {
            ...state.cvData,
            experience: [...state.cvData.experience, experience]
          },
          isDirty: true
        }))
      },

      removeExperience: (index) => {
        set((state) => {
          const newExperience = state.cvData.experience.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, experience: newExperience },
            isDirty: true
          }
        })
      },

      // Education management
      updateEducation: (index, education) => {
        set((state) => {
          const newEducation = [...state.cvData.education]
          newEducation[index] = education
          return {
            cvData: { ...state.cvData, education: newEducation },
            isDirty: true
          }
        })
      },

      addEducation: (education) => {
        set((state) => ({
          cvData: {
            ...state.cvData,
            education: [...state.cvData.education, education]
          },
          isDirty: true
        }))
      },

      removeEducation: (index) => {
        set((state) => {
          const newEducation = state.cvData.education.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, education: newEducation },
            isDirty: true
          }
        })
      },

      // Skills management
      updateSkills: (skills) => {
        set((state) => ({
          cvData: { ...state.cvData, skills },
          isDirty: true
        }))
      },

      addSkill: (skill) => {
        set((state) => {
          const currentSkills = state.cvData.skills
          if (!currentSkills.includes(skill)) {
            return {
              cvData: {
                ...state.cvData,
                skills: [...currentSkills, skill]
              },
              isDirty: true
            }
          }
          return state
        })
      },

      removeSkill: (index) => {
        set((state) => {
          const newSkills = state.cvData.skills.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, skills: newSkills },
            isDirty: true
          }
        })
      },

      // Tools management
      updateTools: (tools) => {
        set((state) => ({
          cvData: { ...state.cvData, toolsList: tools },
          isDirty: true
        }))
      },

      addTool: (tool) => {
        set((state) => {
          const currentTools = state.cvData.toolsList
          if (!currentTools.includes(tool)) {
            return {
              cvData: {
                ...state.cvData,
                toolsList: [...currentTools, tool]
              },
              isDirty: true
            }
          }
          return state
        })
      },

      removeTool: (index) => {
        set((state) => {
          const newTools = state.cvData.toolsList.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, toolsList: newTools },
            isDirty: true
          }
        })
      },

      // Training management
      updateTraining: (index, training) => {
        set((state) => {
          const newTrainings = [...state.cvData.trainings]
          newTrainings[index] = training
          return {
            cvData: { ...state.cvData, trainings: newTrainings },
            isDirty: true
          }
        })
      },

      addTraining: (training) => {
        set((state) => ({
          cvData: {
            ...state.cvData,
            trainings: [...state.cvData.trainings, training]
          },
          isDirty: true
        }))
      },

      removeTraining: (index) => {
        set((state) => {
          const newTrainings = state.cvData.trainings.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, trainings: newTrainings },
            isDirty: true
          }
        })
      },

      // Reference management
      updateReference: (index, reference) => {
        set((state) => {
          const newReferences = [...state.cvData.references]
          newReferences[index] = reference
          return {
            cvData: { ...state.cvData, references: newReferences },
            isDirty: true
          }
        })
      },

      addReference: (reference) => {
        set((state) => ({
          cvData: {
            ...state.cvData,
            references: [...state.cvData.references, reference]
          },
          isDirty: true
        }))
      },

      removeReference: (index) => {
        set((state) => {
          const newReferences = state.cvData.references.filter((_, i) => i !== index)
          return {
            cvData: { ...state.cvData, references: newReferences },
            isDirty: true
          }
        })
      },

      // Theme updates
      updateTheme: (theme) => {
        set((state) => ({
          cvData: { ...state.cvData, ...theme },
          isDirty: true
        }))
      },

      // Section title updates
      updateSectionTitles: (titles) => {
        set((state) => ({
          cvData: { ...state.cvData, ...titles },
          isDirty: true
        }))
      },

      // Section toggles
      toggleSection: (section, enabled) => {
        set((state) => ({
          cvData: { ...state.cvData, [section]: enabled },
          isDirty: true
        }))
      },

      // Footer quote
      updateFooterQuote: (quote) => {
        set((state) => ({
          cvData: { ...state.cvData, footerQuote: quote },
          isDirty: true
        }))
      }
    }),
    {
      name: 'resume-store',
      // Only persist the CV data and some UI state
      partialize: (state) => ({
        cvData: state.cvData,
        hasPaid: state.hasPaid,
        currentTemplate: state.currentTemplate
      })
    }
  )
)
