
export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  year: string;
  description: string;
}

export interface TrainingItem {
  id: string;
  name: string;
  provider: string;
  year: string;
  description: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  company: string;
  position: string;
  contact: string;
}

export interface CVData {
  // Theme & Layout
  layoutStyle: 'modern' | 'minimal' | 'executive';
  themeColor: string;
  fontFamily: 'Inter' | 'Lato' | 'Merriweather' | 'Roboto Slab' | 'Open Sans'; // NEW: Font Selection
  showPageBorder: boolean;
  borderStyle: 'solid' | 'double' | 'dashed' | 'none';
  
  // Personal Info
  profilePhoto: string | null;
  cvTitle: string;
  cvTitleSize: string; // e.g. '16px'
  cvTitleAlign: 'left' | 'center' | 'right';
  fullName: string;
  fullNameSize: string; // e.g. '32px'
  fullNameAlign: 'left' | 'center' | 'right';
  desiredPositions: string[];
  
  // Quotes
  favoriteQuote: string;
  
  // OMG
  objective: string;
  mission: string;
  goal: string;
  
  // Contact
  mobile: string;
  whatsapp: string;
  email: string;
  facebook: string;
  linkedin: string;
  onlinejobs: string;
  meetId: string;
  zoomId: string;
  location: string;
  contactInfoSize: string; // e.g. '14px'
  
  // Footer
  footerQuote: string;
  footerStyle: 'simple' | 'modern'; 
  footerTextSize: string;
  footerBottomMargin: string;
  
  // Section Titles (NEW: Customizable)
  experienceTitle: string;
  educationTitle: string;
  skillsTitle: string;
  referencesTitle: string;
  toolsTitle: string;
  
  // Section Configs
  experienceBorderScope: 'individual' | 'group' | 'none';
  experienceBorderStyle: 'solid' | 'dashed' | 'none';
  experienceLogoPosition: 'left' | 'right';
  experienceTextSize: string;
  
  educationBorderScope: 'individual' | 'group' | 'none';
  
  skillsLayout: 'pills' | 'list';
  skillsTextSize: string;
  skillsBorderScope: 'individual' | 'group' | 'none';
  
  trainingsBorderScope: 'individual' | 'group' | 'none';

  toolsEnabled: boolean;
  toolsList: string[]; // NEW: Customizable list of tools
  referencesEnabled: boolean;

  // Data
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  trainings: TrainingItem[];
  references: ReferenceItem[];
}

export const INITIAL_CV_DATA: CVData = {
  layoutStyle: 'modern',
  themeColor: '#3b82f6', // Bright Blue
  fontFamily: 'Inter',
  showPageBorder: false,
  borderStyle: 'none',
  
  profilePhoto: null,
  cvTitle: 'Curriculum Vitae',
  cvTitleSize: '16px',
  cvTitleAlign: 'center',
  fullName: 'Christian Dave Borbon Motlog',
  fullNameSize: '32px',
  fullNameAlign: 'center',
  desiredPositions: ['Virtual Assistant', 'Social Media Manager', 'Data Entry Specialist'],
  
  favoriteQuote: '',
  
  objective: '',
  mission: '',
  goal: '',
  
  mobile: '+1 234 567 8900',
  whatsapp: '',
  email: 'contact@example.com',
  facebook: '',
  linkedin: '',
  onlinejobs: '',
  meetId: '',
  zoomId: '',
  location: 'Manila, Philippines',
  contactInfoSize: '12px',
  
  footerQuote: "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  footerStyle: 'simple',
  footerTextSize: '12px',
  footerBottomMargin: '12px',
  
  experienceTitle: 'Work Experience',
  educationTitle: 'Education',
  skillsTitle: 'Skills & Competencies',
  referencesTitle: 'References',
  toolsTitle: 'Software Proficiency',
  
  experienceBorderScope: 'individual',
  experienceBorderStyle: 'solid',
  experienceLogoPosition: 'left',
  experienceTextSize: '14px',
  
  educationBorderScope: 'none',
  
  skillsLayout: 'pills',
  skillsTextSize: '14px',
  skillsBorderScope: 'none',
  
  trainingsBorderScope: 'none',
  
  toolsEnabled: true,
  toolsList: ['G-Suite', 'Office 365', 'Slack', 'Zoom', 'Canva', 'Trello', 'Notion', 'Asana'], // Default tools
  referencesEnabled: true,

  experience: [],
  education: [],
  skills: ['Communication', 'Time Management'],
  trainings: [],
  references: []
};
