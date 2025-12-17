import React from 'react';
import { CVData } from '../types';
import { MapPin, Mail, Phone, Facebook, Linkedin, Video, Globe, Smartphone, Monitor } from 'lucide-react';

interface CVPreviewProps {
  data: CVData;
  scale?: number;
}

const CVPreview: React.FC<CVPreviewProps> = ({ data, scale = 1 }) => {
  const { themeColor, showPageBorder, borderStyle, layoutStyle, fontFamily } = data;

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '0,0,0';
  };

  const themeRgb = hexToRgb(themeColor);

  return (
    <div className="cv-preview-wrapper w-full flex justify-center py-8 overflow-y-auto h-full print:bg-white print:p-0 transition-transform origin-top select-none" style={{ transform: `scale(${scale})` }}>
      
      {/* A4 Paper Container */}
      <div 
        id="cv-document"
        className={`bg-white shadow-xl print:shadow-none w-[210mm] min-h-[297mm] h-auto mx-auto relative text-slate-800 transition-all duration-300 flex flex-col`}
        style={{
          border: showPageBorder ? `4px ${borderStyle} ${themeColor}` : 'none',
          padding: layoutStyle === 'minimal' ? '40px 50px' : '40px',
          fontFamily: fontFamily || 'Inter'
        }}
      >
        
        {/* === LAYOUT: MODERN (Sidebar Left) === */}
        {layoutStyle === 'modern' && (
             <div className="flex flex-row min-h-full gap-8 h-auto">
                {/* Sidebar */}
                <div className="w-1/3 flex flex-col gap-6 border-r pr-6 shrink-0 h-auto" style={{ borderColor: themeColor }}>
                    <div className="text-center break-inside-avoid">
                        {data.profilePhoto && (
                            <div className="mb-4 relative inline-block">
                                <img 
                                    src={data.profilePhoto} 
                                    alt="Profile" 
                                    className="w-32 h-32 object-cover rounded-full border-[3px] shadow-md"
                                    style={{ borderColor: themeColor }}
                                />
                            </div>
                        )}
                        <h1 className="font-display font-bold uppercase leading-tight text-slate-900 mb-2 break-words" style={{ fontSize: '24px' }}>{data.fullName}</h1>
                        <p className="text-sm font-medium uppercase tracking-widest mb-4 break-words" style={{ color: themeColor }}>{data.cvTitle}</p>
                    </div>

                    {/* Contact (Sidebar version) */}
                    <div className="space-y-2 text-sm text-slate-600 break-words break-inside-avoid">
                        {data.email && <div className="flex items-center gap-2 break-all"><Mail size={14} className="shrink-0"/> {data.email}</div>}
                        {data.mobile && <div className="flex items-center gap-2"><Phone size={14} className="shrink-0"/> {data.mobile}</div>}
                        {data.location && <div className="flex items-center gap-2"><MapPin size={14} className="shrink-0"/> {data.location}</div>}
                    </div>

                    {/* Skills */}
                    {data.skills.length > 0 && (
                        <div className="break-inside-avoid">
                            <h3 className="font-display font-bold uppercase border-b mb-3 pb-1 text-sm tracking-wider" style={{ color: themeColor, borderColor: themeColor }}>{data.skillsTitle}</h3>
                            <div className="flex flex-wrap gap-1.5">
                                {data.skills.map((skill, i) => (
                                    <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded break-words">{skill}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Education */}
                    {data.education.length > 0 && (
                        <div className="break-inside-avoid">
                            <h3 className="font-display font-bold uppercase border-b mb-3 pb-1 text-sm tracking-wider" style={{ color: themeColor, borderColor: themeColor }}>{data.educationTitle}</h3>
                            {data.education.map(edu => (
                                <div key={edu.id} className="mb-3 break-inside-avoid">
                                    <p className="font-bold text-sm text-slate-800 break-words">{edu.degree}</p>
                                    <p className="text-xs text-slate-600 break-words">{edu.school}</p>
                                    <p className="text-xs text-slate-400">{edu.year}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* References */}
                    {data.referencesEnabled && data.references.length > 0 && (
                        <div className="break-inside-avoid">
                             <h3 className="font-display font-bold uppercase border-b mb-3 pb-1 text-sm tracking-wider" style={{ color: themeColor, borderColor: themeColor }}>{data.referencesTitle}</h3>
                             {data.references.map(ref => (
                                <div key={ref.id} className="mb-2 text-xs break-inside-avoid">
                                    <p className="font-bold break-words">{ref.name}</p>
                                    <p className="text-slate-500 break-words">{ref.company}</p>
                                    <p className="text-blue-600 break-all">{ref.contact}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main Content */}
                <div className="w-2/3 flex flex-col gap-6">
                    {/* OMG Section - Render all if present */}
                    {(data.objective || data.mission || data.goal) && (
                        <div className="break-inside-avoid">
                            <h3 className="font-display font-bold uppercase text-lg mb-2 flex items-center gap-2" style={{ color: themeColor }}>
                                <span className="w-8 h-1 bg-current"></span> Profile
                            </h3>
                            {data.objective && (
                                <p className="text-sm text-slate-700 leading-relaxed text-justify break-words mb-3">
                                    {data.objective}
                                </p>
                            )}
                            {data.mission && (
                                <p className="text-sm text-slate-700 leading-relaxed text-justify break-words mb-3">
                                    <strong className="text-slate-900">Mission: </strong>{data.mission}
                                </p>
                            )}
                            {data.goal && (
                                <p className="text-sm text-slate-700 leading-relaxed text-justify break-words">
                                    <strong className="text-slate-900">Goal: </strong>{data.goal}
                                </p>
                            )}
                        </div>
                    )}

                    {data.experience.length > 0 && (
                        <div>
                            <h3 className="font-display font-bold uppercase text-lg mb-4 flex items-center gap-2" style={{ color: themeColor }}>
                                <span className="w-8 h-1 bg-current"></span> {data.experienceTitle}
                            </h3>
                            <div className="space-y-4">
                                {data.experience.map((exp, index) => {
                                    // Grouping Logic
                                    const isGrouped = index > 0 && data.experience[index - 1].company === exp.company;
                                    
                                    return (
                                    <div key={exp.id} className={`relative pl-4 border-l-2 ${isGrouped ? 'mt-0 pt-2' : 'mt-4 pt-1'} break-inside-avoid`} style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
                                        <div className="absolute -left-[5px] top-2 w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></div>
                                        <h4 className="font-bold text-slate-900 break-words">{exp.position}</h4>
                                        <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
                                            {/* Hide Company Name if Grouped */}
                                            {isGrouped ? (
                                                <span className="opacity-0"></span>
                                            ) : (
                                                <span className="break-words">{exp.company}</span>
                                            )}
                                            <span className="shrink-0 ml-2">{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
                                        </div>
                                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words" style={{ fontSize: data.experienceTextSize }}>{exp.description}</p>
                                    </div>
                                )})}
                            </div>
                        </div>
                    )}

                    {data.toolsEnabled && (data.toolsList?.length || 0) > 0 && (
                        <div className="break-inside-avoid">
                             <h3 className="font-display font-bold uppercase text-lg mb-4 flex items-center gap-2" style={{ color: themeColor }}>
                                <span className="w-8 h-1 bg-current"></span> {data.toolsTitle}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {(data.toolsList || []).map(tool => (
                                    <div key={tool} className="text-center px-3 py-2 bg-slate-5 rounded border border-slate-100 break-words">
                                        <span className="text-[10px] font-bold text-slate-600">{tool}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
             </div>
        )}

        {/* === LAYOUT: MINIMAL (Single Column) === */}
        {layoutStyle === 'minimal' && (
            <div className="max-w-3xl mx-auto w-full h-full">
                <header className="border-b-2 pb-6 mb-8 text-center" style={{ borderColor: themeColor }}>
                    <h1 className="font-display font-bold uppercase tracking-tight text-4xl mb-2 break-words" style={{ color: '#0f172a' }}>{data.fullName}</h1>
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 mb-4 break-words">{data.cvTitle}</p>
                    <div className="flex justify-center flex-wrap gap-4 text-sm text-slate-600">
                        {data.email && <span className="break-all">{data.email}</span>}
                        {data.mobile && <span>{data.mobile}</span>}
                        {data.location && <span>{data.location}</span>}
                        {data.linkedin && <span className="text-blue-600 font-bold">LinkedIn</span>}
                    </div>
                </header>

                {(data.objective || data.mission || data.goal) && (
                    <div className="mb-8 text-center break-inside-avoid">
                        {data.objective && <p className="text-sm text-slate-700 leading-7 italic max-w-2xl mx-auto break-words mb-3">"{data.objective}"</p>}
                        {data.mission && (
                            <p className="text-sm text-slate-700 leading-7 max-w-2xl mx-auto break-words mb-3">
                                <strong className="text-slate-900 not-italic">Mission: </strong>{data.mission}
                            </p>
                        )}
                        {data.goal && (
                            <p className="text-sm text-slate-700 leading-7 max-w-2xl mx-auto break-words">
                                <strong className="text-slate-900 not-italic">Goal: </strong>{data.goal}
                            </p>
                        )}
                    </div>
                )}

                {data.experience.length > 0 && (
                    <section className="mb-10">
                        <h3 className="font-display font-bold uppercase text-sm tracking-widest mb-6 text-center border-b pb-2 mx-auto w-24" style={{ borderColor: themeColor }}>{data.experienceTitle}</h3>
                        <div className="space-y-6">
                            {data.experience.map((exp, index) => {
                                const isGrouped = index > 0 && data.experience[index - 1].company === exp.company;
                                return (
                                <div key={exp.id} className={`${isGrouped ? "mt-4 pl-4 border-l-2 border-slate-100" : "mt-8"} break-inside-avoid`}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className="font-bold text-lg text-slate-900 break-words">{exp.position}</h4>
                                        <span className="text-sm font-mono text-slate-500 shrink-0 ml-2">{exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}</span>
                                    </div>
                                    {!isGrouped && (
                                        <p className="text-sm font-semibold text-slate-600 mb-2 uppercase tracking-wide break-words" style={{ color: themeColor }}>{exp.company}</p>
                                    )}
                                    <p className="text-slate-700 text-sm leading-relaxed text-justify break-words" style={{ fontSize: data.experienceTextSize }}>{exp.description}</p>
                                </div>
                            )})}
                        </div>
                    </section>
                )}

                <div className="grid grid-cols-2 gap-10">
                    {data.education.length > 0 && (
                        <section className="break-inside-avoid">
                            <h3 className="font-display font-bold uppercase text-xs tracking-widest mb-4 border-b pb-1" style={{ borderColor: themeColor }}>{data.educationTitle}</h3>
                            {data.education.map(edu => (
                                <div key={edu.id} className="mb-4 break-inside-avoid">
                                    <p className="font-bold text-sm break-words">{edu.degree}</p>
                                    <p className="text-xs text-slate-600 break-words">{edu.school}</p>
                                    <p className="text-xs text-slate-500">{edu.year}</p>
                                </div>
                            ))}
                        </section>
                    )}
                    {data.skills.length > 0 && (
                        <section className="break-inside-avoid">
                            <h3 className="font-display font-bold uppercase text-xs tracking-widest mb-4 border-b pb-1" style={{ borderColor: themeColor }}>{data.skillsTitle}</h3>
                            <div className="flex flex-wrap gap-2">
                                {data.skills.map((skill, i) => (
                                    <span key={i} className="text-sm text-slate-700 font-medium break-words">• {skill}</span>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        )}

        {/* === LAYOUT: EXECUTIVE (Header Top, 2 Columns) === */}
        {layoutStyle === 'executive' && (
            <div className="h-full flex flex-col min-h-full">
                <header className="bg-slate-900 text-white -m-[40px] mb-8 p-10 flex justify-between items-center" style={{ backgroundColor: data.themeColor === '#334155' ? '#0f172a' : '#1e293b' }}>
                    <div>
                        <h1 className="font-display font-bold text-4xl mb-1 break-words">{data.fullName}</h1>
                        <p className="text-lg opacity-80 font-light break-words">{data.cvTitle}</p>
                    </div>
                    <div className="text-right text-sm opacity-90 space-y-1">
                        <p className="break-all">{data.email}</p>
                        <p>{data.mobile}</p>
                        <p className="break-words">{data.location}</p>
                    </div>
                </header>

                <div className="flex gap-8 flex-1">
                    <div className="flex-1 space-y-6">
                        {(data.objective || data.mission || data.goal) && (
                            <section className="break-inside-avoid">
                                <h3 className="font-display font-bold text-lg uppercase mb-3 border-b-2 pb-1 inline-block" style={{ color: themeColor, borderColor: themeColor }}>Executive Summary</h3>
                                {data.objective && (
                                    <p className="text-sm text-slate-700 leading-relaxed text-justify break-words mb-3">{data.objective}</p>
                                )}
                                {data.mission && (
                                    <p className="text-sm text-slate-700 leading-relaxed text-justify break-words mb-3">
                                        <strong className="text-slate-900">Mission: </strong>{data.mission}
                                    </p>
                                )}
                                {data.goal && (
                                    <p className="text-sm text-slate-700 leading-relaxed text-justify break-words">
                                        <strong className="text-slate-900">Goal: </strong>{data.goal}
                                    </p>
                                )}
                            </section>
                        )}

                        {data.experience.length > 0 && (
                            <section>
                                <h3 className="font-display font-bold text-lg uppercase mb-4 border-b-2 pb-1 inline-block" style={{ color: themeColor, borderColor: themeColor }}>{data.experienceTitle}</h3>
                                <div className="space-y-6">
                                    {data.experience.map((exp, index) => {
                                        const isGrouped = index > 0 && data.experience[index - 1].company === exp.company;
                                        return (
                                        <div key={exp.id} className={`${isGrouped ? "pl-4 border-l-2 border-slate-200" : ""} break-inside-avoid`}>
                                            <h4 className="font-bold text-base text-slate-900 break-words">{exp.position}</h4>
                                            <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                                {!isGrouped && (
                                                    <>
                                                    <span className="font-semibold break-words">{exp.company}</span>
                                                    <span className="w-1 h-1 bg-slate-400 rounded-full shrink-0"></span>
                                                    </>
                                                )}
                                                <span className="italic shrink-0">{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
                                            </div>
                                            <p className="text-sm text-slate-700 leading-relaxed break-words" style={{ fontSize: data.experienceTextSize }}>{exp.description}</p>
                                        </div>
                                    )})}
                                </div>
                            </section>
                        )}
                    </div>

                    <div className="w-1/3 space-y-6 bg-slate-50 p-4 rounded-lg h-fit shrink-0">
                        {data.skills.length > 0 && (
                            <section className="break-inside-avoid">
                                <h3 className="font-display font-bold text-sm uppercase mb-3 text-slate-800">{data.skillsTitle}</h3>
                                <div className="flex flex-col gap-2">
                                    {data.skills.map((skill, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: themeColor }}></div>
                                            <span className="text-sm font-medium text-slate-700 break-words">{skill}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {data.education.length > 0 && (
                            <section className="break-inside-avoid">
                                <h3 className="font-display font-bold text-sm uppercase mb-3 text-slate-800">{data.educationTitle}</h3>
                                {data.education.map(edu => (
                                    <div key={edu.id} className="mb-3 border-l-2 pl-3 break-inside-avoid" style={{ borderColor: themeColor }}>
                                        <p className="font-bold text-sm break-words">{edu.degree}</p>
                                        <p className="text-xs text-slate-600 break-words">{edu.school}</p>
                                        <p className="text-xs text-slate-500">{edu.year}</p>
                                    </div>
                                ))}
                            </section>
                        )}
                        
                        {data.desiredPositions.length > 0 && (
                            <section className="break-inside-avoid">
                                <h3 className="font-display font-bold text-sm uppercase mb-3 text-slate-800">Target Roles</h3>
                                <div className="flex flex-wrap gap-1">
                                    {data.desiredPositions.map((pos, i) => (
                                        <span key={i} className="text-xs bg-white border border-slate-200 px-2 py-1 rounded shadow-sm text-slate-600 break-words">{pos}</span>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        )}
        
        {/* Footer (Common) */}
        <footer className="mt-auto pt-6 border-t text-center text-slate-400 text-xs break-inside-avoid">
            {data.footerQuote && <p className="italic mb-1 font-serif opacity-70 break-words">"{data.footerQuote}"</p>}
            <p>Generated by NextGen Resume</p>
        </footer>

      </div>
    </div>
  );
};

export default CVPreview;