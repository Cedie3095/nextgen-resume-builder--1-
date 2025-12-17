

import React, { useState, useEffect, useRef } from 'react';
import { Save, Download, ArrowLeft, Wand2, Trash2, Camera, Palette, ChevronDown, ChevronUp, FileUp, Monitor, User, Briefcase, GraduationCap, Award, BookOpen, Sliders, PenTool, Layout, CheckCircle2, AlertCircle, X, ImagePlus, Sparkles, Bot, FileText, BarChart3, TrendingUp, Plus, ArrowUp, ArrowDown, Undo2, Redo2, Menu, Quote, RotateCcw } from 'lucide-react';
import CVPreview from './CVPreview';
import { CVData, INITIAL_CV_DATA, ExperienceItem, EducationItem, TrainingItem, ReferenceItem } from '../types';
import { generateContent, generateSkills, generateImage, parseCVDataFromText, analyzeCV, AnalysisResult } from '../services/geminiService';

interface BuilderProps {
  onBack: () => void;
}

// Modern Collapsible Section Component
const Section: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    isOpen?: boolean;
}> = ({ title, icon, children, isOpen = false }) => {
    const [open, setOpen] = useState(isOpen);
    return (
        <div className="border-b border-slate-800/50">
            <button 
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between p-4 bg-slate-900/50 hover:bg-slate-800 transition text-left group"
            >
                <div className="flex items-center gap-3 font-medium text-slate-300 group-hover:text-white">
                    <div className="text-slate-500 group-hover:text-blue-400 transition">{icon}</div>
                    <span className="font-display tracking-wide">{title}</span>
                </div>
                {open ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
            </button>
            {open && <div className="p-4 bg-slate-950/30 animate-in fade-in slide-in-from-top-2 duration-200 border-l-2 border-slate-800 ml-1">{children}</div>}
        </div>
    );
};

// UI Components for Inputs (Defined OUTSIDE Builder to prevent focus loss)
const DarkInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className={`w-full bg-slate-800 border border-slate-700 text-slate-200 rounded p-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors ${props.className || ''}`} />
);

const DarkSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} className={`w-full bg-slate-800 border border-slate-700 text-slate-200 rounded p-2 text-sm focus:border-blue-500 outline-none ${props.className || ''}`}>
      {props.children}
  </select>
);

const DarkTextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} className={`w-full bg-slate-800 border border-slate-700 text-slate-200 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors resize-none custom-scrollbar ${props.className || ''}`} />
);

const BLANK_CV_DATA: CVData = {
    ...INITIAL_CV_DATA,
    fullName: '',
    cvTitle: '',
    desiredPositions: [],
    objective: '',
    mission: '',
    goal: '',
    mobile: '',
    email: '',
    location: '',
    skills: [],
    experience: [],
    education: [],
    toolsList: [],
    references: [],
    profilePhoto: null,
    footerQuote: ''
};

const Builder: React.FC<BuilderProps> = ({ onBack }) => {
  // State Initialization
  const [data, setData] = useState<CVData>(() => {
    const saved = localStorage.getItem('cv_draft');
    const parsed = saved ? JSON.parse(saved) : INITIAL_CV_DATA;
    return { ...INITIAL_CV_DATA, ...parsed };
  });

  // Undo/Redo History State
  const [history, setHistory] = useState<CVData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isUndoRedoAction, setIsUndoRedoAction] = useState(false);

  // General UI State
  const [activeTab, setActiveTab] = useState<'content' | 'design'>('content');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false); // Mobile toggle
  const [aiLoading, setAiLoading] = useState<{ [key: string]: boolean }>({});
  
  // Modals & Popups State
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [improveImport, setImproveImport] = useState(true);
  const [photoGender, setPhotoGender] = useState('female');
  const [zoom, setZoom] = useState(90);
  const [positionInput, setPositionInput] = useState('');
  const [toolInput, setToolInput] = useState('');
  const [atsScore, setAtsScore] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null); 
  const photoUploadRef = useRef<HTMLInputElement>(null);

  // History Management
  useEffect(() => {
    if (!isUndoRedoAction) {
        // Debounce history updates slightly to avoid saving every character type immediately
        const timer = setTimeout(() => {
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(JSON.parse(JSON.stringify(data)));
            
            // Limit history size to 50
            if (newHistory.length > 50) newHistory.shift();
            
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
        }, 500);
        return () => clearTimeout(timer);
    }
    setIsUndoRedoAction(false);
  }, [data]);

  const handleUndo = () => {
      if (historyIndex > 0) {
          setIsUndoRedoAction(true);
          const prevData = history[historyIndex - 1];
          setData(prevData);
          setHistoryIndex(historyIndex - 1);
      }
  };

  const handleRedo = () => {
      if (historyIndex < history.length - 1) {
          setIsUndoRedoAction(true);
          const nextData = history[historyIndex + 1];
          setData(nextData);
          setHistoryIndex(historyIndex + 1);
      }
  };

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('cv_draft', JSON.stringify(data));
    if (!analysisResult) {
        calculateATSScore();
    }
  }, [data]);

  // Keyboard Shortcurts (Ctrl+Z)
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
              e.preventDefault();
              if (e.shiftKey) {
                  handleRedo();
              } else {
                  handleUndo();
              }
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history, historyIndex]);


  const calculateATSScore = () => {
      let score = 0;
      if (data.fullName) score += 5;
      if (data.email) score += 5;
      if (data.mobile) score += 5;
      if (data.desiredPositions.length > 0) score += 10;
      if (data.skills.length > 5) score += 10;
      if (data.experience.length >= 2) score += 20;
      if (data.education.length >= 1) score += 10;
      if (data.objective.length > 50) score += 15;
      if (data.toolsEnabled) score += 5;
      if (JSON.stringify(data).toLowerCase().includes('manage')) score += 5;
      setAtsScore(Math.min(100, score));
  };

  const updateField = (section: keyof CVData, value: any) => {
    setData(prev => ({ ...prev, [section]: value }));
  };

  const handleResetData = () => {
      if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
          setData(BLANK_CV_DATA);
      }
  };

  // Helper for Sorting items
  const moveItem = (section: 'experience' | 'education' | 'references', index: number, direction: 'up' | 'down') => {
      const items = [...data[section]];
      if (direction === 'up' && index > 0) {
          [items[index], items[index - 1]] = [items[index - 1], items[index]];
      } else if (direction === 'down' && index < items.length - 1) {
          [items[index], items[index + 1]] = [items[index + 1], items[index]];
      }
      updateField(section, items);
  };

  const handleAiGenerate = async (field: keyof CVData, mode: 'write' | 'improve' = 'write') => {
    setAiLoading(prev => ({ ...prev, [field]: true }));
    let prompt = "";
    
    // Get current text safely
    const currentText = (data[field] as string) || '';

    if (mode === 'improve') {
        if (!currentText) mode = 'write';
        else prompt = `Act as a professional top-tier CV writer. Rewrite and strictly improve the following text. Goal: Make it more professional, impactful, concise, and ATS-friendly. Original Text: "${currentText}"`;
    }

    if (mode === 'write') {
        switch(field) {
            case 'objective': prompt = `Write a professional career objective (min 80 words) for a ${data.desiredPositions.join('/') || 'Virtual Assistant'} highlighting adaptability.`; break;
            case 'mission': prompt = `Write a professional mission statement (min 80 words) for a ${data.desiredPositions[0] || 'professional'}.`; break;
            case 'goal': prompt = `Write a concise professional goal statement (min 80 words) about growing with a company.`; break;
            case 'footerQuote': prompt = `Give me a short, inspiring quote about success and hard work. No attribution needed. Keep it under 20 words.`; break;
        }
    }

    if (prompt) {
        const result = await generateContent(prompt);
        updateField(field, result);
    }
    setAiLoading(prev => ({ ...prev, [field]: false }));
  };

  const generateRelevantSkills = async () => {
    setAiLoading(prev => ({ ...prev, skills: true }));
    const newSkills = await generateSkills(data.desiredPositions);
    if (newSkills.length > 0) updateField('skills', [...data.skills, ...newSkills]);
    setAiLoading(prev => ({ ...prev, skills: false }));
  };

  const handleSmartImport = async () => {
      if (!importText.trim()) return;
      setIsImporting(true);
      const parsedData = await parseCVDataFromText(importText, improveImport);
      if (parsedData) {
          setData(prev => ({
              ...prev, ...parsedData,
              experience: parsedData.experience?.map((e: any) => ({ ...e, id: Date.now().toString() + Math.random().toString() })) || prev.experience,
              education: parsedData.education?.map((e: any) => ({ ...e, id: Date.now().toString() + Math.random().toString() })) || prev.education,
              skills: parsedData.skills || prev.skills,
              desiredPositions: parsedData.desiredPositions || prev.desiredPositions,
              layoutStyle: prev.layoutStyle, themeColor: prev.themeColor, fontFamily: prev.fontFamily, showPageBorder: prev.showPageBorder, borderStyle: prev.borderStyle, profilePhoto: prev.profilePhoto, toolsList: prev.toolsList,
          }));
          setShowImportModal(false);
          setImportText('');
      } else { alert("Could not parse data."); }
      setIsImporting(false);
  };

  const handleSmartAnalyze = async () => {
      setIsAnalyzing(true);
      const result = await analyzeCV(data);
      if (result) { setAnalysisResult(result); setAtsScore(result.score); setShowAnalysisModal(true); } 
      else { alert("Analysis failed."); }
      setIsAnalyzing(false);
  };

  const handlePhotoBoxClick = () => photoUploadRef.current?.click();
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
              updateField('profilePhoto', event.target?.result as string);
              setShowPhotoModal(true);
          };
          reader.readAsDataURL(file);
      }
      if (e.target) e.target.value = ''; 
  };
  const handleAiPhotoGenerate = async () => {
      setAiLoading(prev => ({ ...prev, photo: true }));
      const url = await generateImage(photoGender, 'professional', data.profilePhoto);
      if (url) updateField('profilePhoto', url);
      setAiLoading(prev => ({ ...prev, photo: false }));
      setShowPhotoModal(false);
  };

  const handleLoadDraft = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (event) => { try { setData({ ...INITIAL_CV_DATA, ...JSON.parse(event.target?.result as string) }); } catch (err) { alert('Invalid file'); } };
          reader.readAsText(file);
      }
  };
  const handleSaveDraftFile = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `cv-draft-${new Date().toISOString().split('T')[0]}.json`; a.click();
  };

  // Add Item Functions
  const addExperience = () => updateField('experience', [{ id: Date.now().toString(), company: 'Company Name', position: 'Job Title', startDate: '2023', endDate: '2024', isCurrent: false, description: 'Describe your responsibilities...' }, ...data.experience]);
  const addEducation = () => updateField('education', [{ id: Date.now().toString(), school: 'University', degree: 'Degree', year: '2024', description: '' }, ...data.education]);
  const addReference = () => updateField('references', [{ id: Date.now().toString(), name: 'Name', company: 'Company', position: 'Position', contact: 'Email' }, ...data.references]);
  const handleAddPosition = () => { if (positionInput.trim()) { updateField('desiredPositions', [...data.desiredPositions, positionInput.trim()]); setPositionInput(''); } };
  const handleAddTool = () => { if (toolInput.trim()) { const currentTools = data.toolsList || []; if (!currentTools.includes(toolInput.trim())) { updateField('toolsList', [...currentTools, toolInput.trim()]); } setToolInput(''); } };
  const handleRemoveTool = (toolToRemove: string) => { updateField('toolsList', data.toolsList.filter(t => t !== toolToRemove)); };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 font-sans print:h-auto print:overflow-visible print:block text-slate-200">
      
      <input type="file" ref={fileInputRef} onChange={handleLoadDraft} className="hidden" accept=".json" />
      <input type="file" ref={photoUploadRef} onChange={handlePhotoFileChange} className="hidden" accept="image/*" />

      {/* --- SIDEBAR --- */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-[85vw] md:w-[480px] lg:w-[520px] bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 flex flex-col h-full transition-transform duration-300 shadow-[5px_0_30px_rgba(0,0,0,0.5)] print:hidden
        ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
            <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition"><ArrowLeft size={16}/> Back</button>
            <div className="flex items-center gap-2">
                 <h1 className="font-display font-bold text-lg text-white tracking-wide">Builder<span className="text-blue-500">Pro</span></h1>
            </div>
            
            <div className="flex gap-1">
                {/* Undo/Redo Buttons */}
                <button onClick={handleUndo} disabled={historyIndex <= 0} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed" title="Undo (Ctrl+Z)"><Undo2 size={16}/></button>
                <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed" title="Redo (Ctrl+Shift+Z)"><Redo2 size={16}/></button>
                
                <div className="w-px h-6 bg-slate-800 mx-1 self-center"></div>

                <button onClick={handleResetData} title="Clear Data (Start Fresh)" className="p-2 hover:bg-red-900/30 rounded text-slate-400 hover:text-red-400 transition flex items-center gap-1">
                    <RotateCcw size={18}/> 
                </button>
                <button onClick={() => setShowImportModal(true)} title="Smart Import" className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-blue-400 transition flex items-center gap-1">
                    <Bot size={18}/> <span className="text-xs hidden lg:inline">Auto-Fill</span>
                </button>
                <button onClick={handleSaveDraftFile} title="Save Draft" className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-blue-400 transition"><Save size={18}/></button>
                
                {/* Mobile Close */}
                <button onClick={() => setIsMobileSidebarOpen(false)} className="md:hidden p-2 text-slate-400"><X size={18}/></button>
            </div>
        </div>

        {/* ATS Score Widget */}
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-800">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1 block">Resume Strength</span>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-display font-bold text-white">{atsScore}/100</span>
                    </div>
                </div>
                <button 
                    onClick={handleSmartAnalyze}
                    disabled={isAnalyzing}
                    className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/50 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-blue-500/20 transition disabled:opacity-50"
                >
                    {isAnalyzing ? <Wand2 size={12} className="animate-spin"/> : <BarChart3 size={12} />} 
                    {isAnalyzing ? 'Analyzing...' : 'Smart Analyze'}
                </button>
            </div>
            <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-600 to-purple-500 transition-all duration-1000 ease-out" style={{ width: `${atsScore}%` }}></div>
            </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900">
            <button onClick={() => setActiveTab('content')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'content' ? 'text-blue-400 border-b-2 border-blue-500 bg-slate-800/50' : 'text-slate-500 hover:text-slate-300'}`}>
                <PenTool size={16} /> Content
            </button>
            <button onClick={() => setActiveTab('design')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'design' ? 'text-purple-400 border-b-2 border-purple-500 bg-slate-800/50' : 'text-slate-500 hover:text-slate-300'}`}>
                <Palette size={16} /> Design
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-900">
            
            {/* DESIGN TAB */}
            {activeTab === 'design' && (
                <div className="animate-in fade-in duration-300">
                    <Section title="Layout Configuration" icon={<Layout size={18}/>} isOpen={true}>
                         <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-2 block uppercase">Select Layout Style</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['modern', 'minimal', 'executive'].map((style) => (
                                        <button 
                                            key={style}
                                            onClick={() => updateField('layoutStyle', style)}
                                            className={`p-2 border rounded-lg text-xs capitalize transition-all ${data.layoutStyle === style ? 'border-blue-500 bg-blue-500/10 text-blue-400 ring-1 ring-blue-500' : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-500'}`}
                                        >
                                            <div className="w-full h-8 bg-current opacity-20 mb-1 rounded-sm"></div>
                                            {style}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-2 block uppercase">Typography</label>
                                <div className="grid grid-cols-2 gap-4">
                                     <div>
                                        <span className="text-[10px] text-slate-400 mb-1 block">Font Family</span>
                                        <DarkSelect value={data.fontFamily} onChange={(e) => updateField('fontFamily', e.target.value)}>
                                            <option value="Inter">Inter (Clean)</option>
                                            <option value="Lato">Lato (Friendly)</option>
                                            <option value="Merriweather">Merriweather (Serif)</option>
                                            <option value="Roboto Slab">Roboto Slab (Bold)</option>
                                            <option value="Open Sans">Open Sans (Neutral)</option>
                                        </DarkSelect>
                                     </div>
                                     <div>
                                        <span className="text-[10px] text-slate-400 mb-1 block">Title Size</span>
                                        <DarkSelect value={data.fullNameSize} onChange={(e) => updateField('fullNameSize', e.target.value)}>
                                            <option value="24px">Compact</option>
                                            <option value="32px">Standard</option>
                                            <option value="42px">Large</option>
                                        </DarkSelect>
                                     </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-2 block uppercase">Accent Color</label>
                                <div className="flex gap-3 flex-wrap">
                                    {['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#334155'].map(color => (
                                        <button 
                                            key={color}
                                            onClick={() => updateField('themeColor', color)}
                                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${data.themeColor === color ? 'border-white scale-110 ring-2 ring-white/20' : 'border-transparent'}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>
                         </div>
                    </Section>

                    <Section title="Section Titles & Labels" icon={<Sliders size={18}/>}>
                         <div className="space-y-3">
                             <p className="text-xs text-slate-400 mb-2">Rename sections to match your local standards (e.g., "Career History" instead of "Work Experience").</p>
                             {[
                                 { key: 'experienceTitle', label: 'Work Experience' },
                                 { key: 'educationTitle', label: 'Education' },
                                 { key: 'skillsTitle', label: 'Skills' },
                                 { key: 'toolsTitle', label: 'Tools' },
                                 { key: 'referencesTitle', label: 'References' }
                             ].map((item) => (
                                 <div key={item.key}>
                                     <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">{item.label}</label>
                                     <DarkInput 
                                         value={data[item.key as keyof CVData] as string} 
                                         onChange={(e) => updateField(item.key as keyof CVData, e.target.value)} 
                                     />
                                 </div>
                             ))}
                         </div>
                    </Section>
                    
                    <Section title="Footer Configuration" icon={<Quote size={18}/>}>
                         <div className="space-y-4">
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Footer Quote</label>
                                    <button 
                                        onClick={() => handleAiGenerate('footerQuote', 'write')}
                                        disabled={aiLoading['footerQuote']}
                                        className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 px-2 py-1 rounded flex items-center gap-1 transition"
                                    >
                                        <Wand2 size={10} /> {aiLoading['footerQuote'] ? 'Generating...' : 'Inspire Me'}
                                    </button>
                                </div>
                                <DarkTextArea 
                                    value={data.footerQuote}
                                    onChange={(e) => updateField('footerQuote', e.target.value)}
                                    className="h-20"
                                    placeholder="Enter a quote..."
                                />
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-1 block">Footer Style</label>
                                <DarkSelect value={data.footerStyle} onChange={(e) => updateField('footerStyle', e.target.value)}>
                                    <option value="simple">Simple (Centered)</option>
                                    <option value="modern">Modern (With Accent)</option>
                                </DarkSelect>
                            </div>
                         </div>
                    </Section>
                </div>
            )}

            {/* CONTENT TAB */}
            {activeTab === 'content' && (
                <div className="animate-in fade-in duration-300">
                    {/* Personal Info */}
                    <Section title="Personal Identity" icon={<User size={18} className="text-blue-400"/>} isOpen={true}>
                         <div className="space-y-4">
                            <div className="flex items-start gap-4 p-3 border border-slate-700 rounded-xl bg-slate-800/50">
                                {/* Photo Container */}
                                <div className="relative group">
                                    <div 
                                        className="w-20 h-20 bg-slate-700 rounded-lg flex flex-col items-center justify-center text-slate-400 cursor-pointer overflow-hidden relative border border-slate-600 hover:ring-2 hover:ring-blue-500 transition"
                                        onClick={handlePhotoBoxClick}
                                    >
                                        {data.profilePhoto ? (
                                            <img src={data.profilePhoto} className="w-full h-full object-cover" />
                                        ) : (
                                            <>
                                                <ImagePlus size={24} className="group-hover:text-white transition-colors" />
                                                <span className="text-[9px] mt-1 font-bold">UPLOAD</span>
                                            </>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => setShowPhotoModal(true)}
                                        className="absolute -bottom-2 -right-2 bg-purple-600 hover:bg-purple-500 text-white p-1.5 rounded-full shadow-lg border border-slate-900 transition-transform hover:scale-110"
                                    >
                                        <Sparkles size={12} />
                                    </button>
                                </div>

                                <div className="flex-1 space-y-2">
                                    <DarkInput 
                                        value={data.fullName}
                                        onChange={(e) => updateField('fullName', e.target.value)}
                                        placeholder="Full Name"
                                        className="font-bold text-lg"
                                    />
                                    <DarkInput 
                                        value={data.cvTitle}
                                        onChange={(e) => updateField('cvTitle', e.target.value)}
                                        placeholder="CV Title (e.g. Curriculum Vitae)"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-slate-500 mb-2 block uppercase">Desired Roles</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {data.desiredPositions.map((pos, i) => (
                                        <span key={i} className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs px-2 py-1 rounded-md flex items-center gap-1">
                                            {pos} <button onClick={() => updateField('desiredPositions', data.desiredPositions.filter((_, idx) => idx !== i))}><Trash2 size={10} /></button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <DarkInput 
                                        value={positionInput}
                                        onChange={(e) => setPositionInput(e.target.value)}
                                        placeholder="e.g. Project Manager"
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddPosition()}
                                    />
                                    <button 
                                        onClick={handleAddPosition}
                                        className="bg-slate-700 text-white px-4 rounded text-xs hover:bg-slate-600 font-bold border border-slate-600"
                                    >
                                        ADD
                                    </button>
                                </div>
                            </div>
                         </div>
                    </Section>

                    {/* OMG Section */}
                    <Section title="Professional Summary" icon={<Award size={18} className="text-yellow-500"/>} isOpen={true}>
                         <div className="space-y-4">
                             {['objective', 'mission', 'goal'].map(field => (
                                 <div key={field} className="relative group">
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{field}</label>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleAiGenerate(field as keyof CVData, 'improve')}
                                                disabled={aiLoading[field] || !data[field as keyof CVData]}
                                                className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20 px-2 py-1 rounded flex items-center gap-1 transition disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                <Sparkles size={10} /> Improve
                                            </button>
                                            <button 
                                                onClick={() => handleAiGenerate(field as keyof CVData, 'write')}
                                                disabled={aiLoading[field]}
                                                className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 px-2 py-1 rounded flex items-center gap-1 transition"
                                            >
                                                <Wand2 size={10} /> {aiLoading[field] ? 'Generating...' : 'AI Write'}
                                            </button>
                                        </div>
                                    </div>
                                    <DarkTextArea 
                                        value={data[field as keyof CVData] as string}
                                        onChange={(e) => updateField(field as keyof CVData, e.target.value)}
                                        className="h-24 focus:ring-purple-500/50"
                                        placeholder={`Describe your ${field}...`}
                                    />
                                 </div>
                             ))}
                         </div>
                    </Section>

                    {/* Contact Information */}
                    <Section title="Contact Details" icon={<Sliders size={18} className="text-orange-500"/>}>
                        <div className="grid grid-cols-2 gap-3">
                            {['mobile', 'whatsapp', 'email', 'location', 'facebook', 'linkedin', 'onlinejobs', 'meetId', 'zoomId'].map(field => (
                                <div key={field}>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">{field.replace('Id', ' ID')}</label>
                                    <DarkInput 
                                        value={data[field as keyof CVData] as string}
                                        onChange={(e) => updateField(field as keyof CVData, e.target.value)}
                                        placeholder={field}
                                    />
                                </div>
                            ))}
                        </div>
                    </Section>

                    {/* Work Experience */}
                    <Section title={data.experienceTitle} icon={<Briefcase size={18} className="text-teal-500"/>}>
                        <div className="space-y-4">
                            {data.experience.map((exp, idx) => (
                                <div key={exp.id} className="p-4 border border-slate-700 rounded-lg bg-slate-800/30 relative group hover:border-blue-500/30 transition">
                                    <div className="absolute top-3 right-3 flex gap-1">
                                        {/* Move Up/Down Buttons */}
                                        <button onClick={() => moveItem('experience', idx, 'up')} disabled={idx === 0} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowUp size={14}/></button>
                                        <button onClick={() => moveItem('experience', idx, 'down')} disabled={idx === data.experience.length - 1} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowDown size={14}/></button>
                                        <div className="w-px h-3 bg-slate-700 mx-1"></div>
                                        <button onClick={() => {
                                            const newData = [...data.experience]; newData.splice(idx, 1); updateField('experience', newData);
                                        }} className="text-slate-500 hover:text-red-400"><Trash2 size={14}/></button>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-2 mb-2 pr-12">
                                        <DarkInput value={exp.position} onChange={(e) => { const d = [...data.experience]; d[idx].position = e.target.value; updateField('experience', d); }} placeholder="Job Title" className="font-bold" />
                                        <DarkInput value={exp.company} onChange={(e) => { const d = [...data.experience]; d[idx].company = e.target.value; updateField('experience', d); }} placeholder="Company" />
                                    </div>
                                    <div className="flex gap-2 mb-2">
                                        <DarkInput value={exp.startDate} onChange={(e) => { const d = [...data.experience]; d[idx].startDate = e.target.value; updateField('experience', d); }} placeholder="Start Date" />
                                        <DarkInput value={exp.endDate} disabled={exp.isCurrent} onChange={(e) => { const d = [...data.experience]; d[idx].endDate = e.target.value; updateField('experience', d); }} placeholder="End Date" />
                                    </div>
                                    <label className="flex items-center gap-2 text-xs text-slate-400 mb-2 cursor-pointer select-none">
                                        <input type="checkbox" checked={exp.isCurrent} onChange={(e) => { const d = [...data.experience]; d[idx].isCurrent = e.target.checked; updateField('experience', d); }} className="rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-0" /> Current Position
                                    </label>
                                    <DarkTextArea value={exp.description} onChange={(e) => { const d = [...data.experience]; d[idx].description = e.target.value; updateField('experience', d); }} placeholder="Describe your achievements..." className="h-20" />
                                </div>
                            ))}
                            <button onClick={addExperience} className="w-full py-3 border border-dashed border-slate-700 rounded-lg text-slate-400 text-xs hover:bg-slate-800 hover:text-white transition flex items-center justify-center gap-2">
                                <span className="bg-slate-700 rounded-full w-4 h-4 flex items-center justify-center">+</span> Add Position
                            </button>
                        </div>
                    </Section>

                    {/* Skills */}
                    <Section title={data.skillsTitle} icon={<BookOpen size={18} className="text-indigo-500"/>}>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-bold text-slate-500">Comma Separated List</label>
                                <button onClick={generateRelevantSkills} className="text-[10px] text-purple-400 font-bold flex items-center gap-1 hover:text-purple-300">
                                    <Wand2 size={10} /> Auto-Suggest
                                </button>
                            </div>
                            <DarkTextArea 
                                value={data.skills.join(', ')} 
                                onChange={(e) => updateField('skills', e.target.value.split(',').map(s=>s.trimStart()))}
                                className="h-20"
                            />
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div>
                                   <label className="text-[10px] font-bold text-slate-500 mb-1 block">Display Layout</label>
                                   <DarkSelect value={data.skillsLayout} onChange={(e) => updateField('skillsLayout', e.target.value)}>
                                       <option value="pills">Pills (Tags)</option>
                                       <option value="list">List</option>
                                   </DarkSelect>
                                </div>
                            </div>
                        </div>
                    </Section>

                     {/* Education */}
                     <Section title={data.educationTitle} icon={<GraduationCap size={18} className="text-red-500"/>}>
                        <div className="space-y-3">
                            {data.education.map((edu, idx) => (
                                 <div key={edu.id} className="p-3 border border-slate-700 rounded bg-slate-800/30 relative group">
                                     <div className="absolute top-2 right-2 flex gap-1">
                                        <button onClick={() => moveItem('education', idx, 'up')} disabled={idx === 0} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowUp size={14}/></button>
                                        <button onClick={() => moveItem('education', idx, 'down')} disabled={idx === data.education.length - 1} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowDown size={14}/></button>
                                        <button onClick={() => { const newData = [...data.education]; newData.splice(idx, 1); updateField('education', newData); }} className="text-slate-500 hover:text-red-400 ml-1"><Trash2 size={14}/></button>
                                     </div>
                                    <DarkInput value={edu.degree} onChange={(e) => { const d = [...data.education]; d[idx].degree = e.target.value; updateField('education', d); }} placeholder="Degree" className="mb-2 font-bold pr-16" />
                                    <DarkInput value={edu.school} onChange={(e) => { const d = [...data.education]; d[idx].school = e.target.value; updateField('education', d); }} placeholder="School" className="mb-2" />
                                    <DarkInput value={edu.year} onChange={(e) => { const d = [...data.education]; d[idx].year = e.target.value; updateField('education', d); }} placeholder="Year" />
                                 </div>
                            ))}
                            <button onClick={addEducation} className="w-full py-2 border border-dashed border-slate-700 rounded text-slate-400 text-xs hover:bg-slate-800">+ Add Education</button>
                        </div>
                    </Section>

                    {/* Tools & References */}
                    <Section title="Tools & Extras" icon={<Monitor size={18} className="text-gray-400"/>}>
                        <div className="space-y-4">
                            <label className="flex items-center justify-between p-3 border border-slate-700 rounded bg-slate-800/50 cursor-pointer hover:border-slate-600">
                                <span className="text-xs font-bold text-slate-300">Show {data.toolsTitle}</span>
                                <input type="checkbox" checked={data.toolsEnabled} onChange={(e) => updateField('toolsEnabled', e.target.checked)} className="rounded bg-slate-700 border-slate-600 text-blue-500"/>
                            </label>
                            
                            {data.toolsEnabled && (
                                <div className="space-y-2 pl-2 border-l-2 border-slate-700 ml-1">
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {data.toolsList.map((tool, i) => (
                                            <span key={i} className="bg-slate-700 text-slate-300 text-xs px-2 py-1 rounded flex items-center gap-1 border border-slate-600">
                                                {tool}
                                                <button onClick={() => handleRemoveTool(tool)} className="hover:text-red-400 transition"><X size={10} /></button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <DarkInput 
                                            value={toolInput} 
                                            onChange={(e) => setToolInput(e.target.value)} 
                                            placeholder="Add tool..." 
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddTool()}
                                        />
                                        <button onClick={handleAddTool} className="px-3 bg-slate-700 rounded border border-slate-600 hover:bg-slate-600 text-white"><Plus size={16} /></button>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="flex items-center justify-between p-3 border border-slate-700 rounded bg-slate-800/50 cursor-pointer mb-2 hover:border-slate-600">
                                    <span className="text-xs font-bold text-slate-300">Show {data.referencesTitle}</span>
                                    <input type="checkbox" checked={data.referencesEnabled} onChange={(e) => updateField('referencesEnabled', e.target.checked)} className="rounded bg-slate-700 border-slate-600 text-blue-500"/>
                                </label>
                                {data.referencesEnabled && (
                                    <div className="space-y-2 pl-2 border-l-2 border-slate-700 ml-1">
                                        {data.references.map((ref, idx) => (
                                            <div key={ref.id} className="p-2 border border-slate-700 rounded bg-slate-800/30 relative text-xs group">
                                                 <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                                    <button onClick={() => moveItem('references', idx, 'up')} disabled={idx === 0} className="text-slate-500 hover:text-white"><ArrowUp size={12}/></button>
                                                    <button onClick={() => moveItem('references', idx, 'down')} disabled={idx === data.references.length - 1} className="text-slate-500 hover:text-white"><ArrowDown size={12}/></button>
                                                    <button onClick={() => { const newData = [...data.references]; newData.splice(idx, 1); updateField('references', newData); }} className="text-slate-500 hover:text-red-400"><Trash2 size={12}/></button>
                                                 </div>
                                                <DarkInput value={ref.name} onChange={(e) => { const d = [...data.references]; d[idx].name = e.target.value; updateField('references', d); }} placeholder="Name" className="mb-1" />
                                                <DarkInput value={ref.company} onChange={(e) => { const d = [...data.references]; d[idx].company = e.target.value; updateField('references', d); }} placeholder="Company" className="mb-1" />
                                                <DarkInput value={ref.contact} onChange={(e) => { const d = [...data.references]; d[idx].contact = e.target.value; updateField('references', d); }} placeholder="Contact" />
                                            </div>
                                        ))}
                                        <button onClick={addReference} className="text-xs text-blue-400 hover:text-blue-300 py-1">+ Add Reference</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Section>
                </div>
            )}
            
            <div className="h-24"></div> {/* Bottom Spacer */}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900 absolute bottom-0 w-full z-20">
             <button onClick={() => window.print()} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-blue-900/50 flex items-center justify-center gap-2 transition-all active:scale-95">
                <Download size={18} /> Download PDF
            </button>
        </div>
      </div>

      {/* Mobile Toggle Button (Visible only on mobile) */}
      <button 
        onClick={() => setIsMobileSidebarOpen(true)}
        className="md:hidden fixed bottom-6 right-6 z-30 bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-900/50 border border-blue-400 animate-pulse"
      >
        <Menu size={24} />
      </button>

      {/* Preview Area */}
      <div className="flex-1 bg-slate-950 h-full relative flex flex-col items-center justify-start overflow-hidden pt-8 print:w-full print:h-auto print:overflow-visible print:absolute print:top-0 print:left-0 print:z-50 print:bg-white print:block ml-0 md:ml-[480px] lg:ml-[520px] print:ml-0">
        {/* Zoom Controls */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-slate-800/90 backdrop-blur-md p-1.5 rounded-full flex gap-4 text-white z-20 shadow-2xl border border-slate-700 print:hidden">
            <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="hover:bg-white/10 p-1.5 rounded-full transition w-8 h-8 flex items-center justify-center">-</button>
            <span className="text-xs font-mono py-2 w-12 text-center text-slate-300">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="hover:bg-white/10 p-1.5 rounded-full transition w-8 h-8 flex items-center justify-center">+</button>
        </div>

        <div className="w-full h-full overflow-y-auto overflow-x-hidden custom-scrollbar pb-32 flex justify-center print:overflow-visible print:h-auto print:block">
             <CVPreview data={data} scale={zoom / 100} />
        </div>
      </div>

      {/* Modals */}
      {showImportModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden animate-in fade-in duration-200">
              <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-2xl relative">
                   <button onClick={() => setShowImportModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white transition"><X size={20} /></button>
                    <h2 className="text-xl font-display font-bold text-white flex items-center gap-2 mb-2"><Bot className="text-blue-500" size={20}/> Smart Import & Auto-Fill</h2>
                    <p className="text-slate-400 text-sm mb-4">Paste your text below. Google Form Responses, LinkedIn About, or old resume text.</p>
                    <div className="mb-4 relative">
                        <textarea value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Paste text here..." className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 focus:border-blue-500 outline-none resize-none custom-scrollbar" />
                    </div>
                    <div className="flex items-center justify-between">
                         <label className="flex items-center gap-2 cursor-pointer group">
                            <input type="checkbox" checked={improveImport} onChange={(e) => setImproveImport(e.target.checked)} className="rounded bg-slate-800 border-slate-600 text-blue-600"/>
                            <span className="text-xs text-slate-300">Auto-Polish & Enhance (AI)</span>
                        </label>
                        <div className="flex gap-3">
                            <button onClick={() => setShowImportModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                            <button onClick={handleSmartImport} disabled={isImporting || !importText.trim()} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg flex items-center gap-2 disabled:opacity-50">
                                {isImporting ? <><Wand2 size={16} className="animate-spin" /> Processing...</> : <><Sparkles size={16} /> Import</>}
                            </button>
                        </div>
                    </div>
              </div>
          </div>
      )}

      {/* Analysis Modal */}
      {showAnalysisModal && analysisResult && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 print:hidden animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar relative">
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur z-10 p-6 border-b border-slate-800 flex justify-between items-center">
                    <h2 className="text-xl font-display font-bold text-white flex items-center gap-2"><BarChart3 className="text-blue-500" size={24}/> AI Resume Critique</h2>
                    <button onClick={() => setShowAnalysisModal(false)} className="text-slate-400 hover:text-white"><X size={24}/></button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center gap-6 p-4 bg-slate-950 rounded-xl border border-slate-800">
                        <div className="relative w-24 h-24 flex items-center justify-center">
                             <div className="text-2xl font-bold text-white">{analysisResult.score}</div>
                        </div>
                        <div><h3 className="text-lg font-bold text-white mb-1">Overall Assessment</h3><p className="text-sm text-slate-400">{analysisResult.summary}</p></div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-slate-800/30 p-4 rounded-xl border border-green-500/20">
                            <h4 className="text-green-400 font-bold mb-3 flex items-center gap-2 text-sm uppercase"><CheckCircle2 size={16}/> Strengths</h4>
                            <ul className="space-y-2">{analysisResult.strengths.map((s, i) => <li key={i} className="text-slate-300 text-sm flex gap-2"><span className="text-green-500/50">•</span> {s}</li>)}</ul>
                        </div>
                        <div className="bg-slate-800/30 p-4 rounded-xl border border-red-500/20">
                            <h4 className="text-red-400 font-bold mb-3 flex items-center gap-2 text-sm uppercase"><AlertCircle size={16}/> Weaknesses</h4>
                            <ul className="space-y-2">{analysisResult.weaknesses.map((w, i) => <li key={i} className="text-slate-300 text-sm flex gap-2"><span className="text-red-500/50">•</span> {w}</li>)}</ul>
                        </div>
                    </div>
                    <div className="bg-blue-900/10 p-5 rounded-xl border border-blue-500/30">
                        <h4 className="text-blue-400 font-bold mb-4 flex items-center gap-2 text-sm uppercase"><TrendingUp size={16}/> Improvements</h4>
                        <div className="space-y-3">{analysisResult.improvements.map((imp, i) => <div key={i} className="flex gap-3 items-start"><div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5">{i+1}</div><p className="text-slate-300 text-sm">{imp}</p></div>)}</div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Photo Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md relative">
                <button onClick={() => setShowPhotoModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white transition"><X size={20} /></button>
                <h2 className="text-xl font-display font-bold text-white flex items-center gap-2 mb-6"><Wand2 className="text-purple-500" size={20}/> AI Profile Studio</h2>
                {data.profilePhoto && (
                    <div className="mb-6 flex flex-col items-center">
                        <img src={data.profilePhoto} className="w-24 h-24 rounded-full border-2 border-slate-700 object-cover mb-3" alt="Preview"/>
                    </div>
                )}
                <div className="space-y-4 mb-6">
                    {data.profilePhoto && <button onClick={() => setShowPhotoModal(false)} className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg font-bold text-sm transition flex items-center justify-center gap-2"><ImagePlus size={16} /> Keep Original</button>}
                    <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-lg">
                        <label className="block text-sm font-bold text-slate-300 mb-3">AI Generation</label>
                        {!data.profilePhoto && (
                            <div className="grid grid-cols-2 gap-3 mb-4">{['male', 'female'].map(g => <button key={g} onClick={() => setPhotoGender(g)} className={`p-2 rounded-lg border capitalize text-sm font-medium transition ${photoGender === g ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>{g}</button>)}</div>
                        )}
                        <button onClick={handleAiPhotoGenerate} disabled={aiLoading['photo']} className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all">
                            {aiLoading['photo'] ? <><Wand2 size={16} className="animate-spin" /> Processing...</> : <><Sparkles size={16} /> {data.profilePhoto ? 'Enhance Photo' : 'Generate Headshot'}</>}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Builder;