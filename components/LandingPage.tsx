import React from 'react';
import { FileText, Zap, Eye, Download, Star, Bot, Sparkles, ChevronRight, Layers } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

const testimonials = [
  { text: "This builder feels like it's from 2050. The AI is incredibly smart.", author: "Sarah Jenkins" },
  { text: "The ATS scoring helped me land 3 interviews in one week.", author: "David Chen" },
  { text: "Sleek, fast, and the designs are top tier.", author: "Maria G." },
];

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden">
      {/* Abstract Background Shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] animate-float"></div>
        <div className="absolute bottom-[10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      <nav className="relative z-10 container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-lg">N</div>
            <span className="font-display font-bold text-xl tracking-tight">NextGen <span className="text-blue-500">Resume AI</span></span>
        </div>
        <button className="text-sm font-medium text-slate-400 hover:text-white transition">Login</button>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 container mx-auto px-6 py-20 lg:py-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-blue-400 mb-6 animate-pulse">
            <Sparkles size={12} />
            <span>AI-Powered CV Generation 2.0</span>
        </div>
        
        <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">
          Design Your Future <br/>
          <span className="text-white">In Seconds.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          The world's most advanced CV builder. Real-time ATS scoring, AI content generation, and futuristic layouts designed to get you hired.
        </p>
        
        <button 
          onClick={onStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-blue-600 font-display rounded-full hover:bg-blue-700 hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 focus:ring-offset-slate-900"
        >
          <span>Launch Builder</span>
          <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:ring-white/40 transition-all"></div>
        </button>

        {/* Floating UI Element Visualization */}
        <div className="mt-16 relative max-w-4xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-20"></div>
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-xl p-4 shadow-2xl transform rotate-x-12 perspective-1000">
                <div className="grid grid-cols-3 gap-4 opacity-50">
                    <div className="h-40 bg-slate-800 rounded-lg animate-pulse"></div>
                    <div className="h-40 bg-slate-800 rounded-lg animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="h-40 bg-slate-800 rounded-lg animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
            </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="relative z-10 py-24 bg-slate-950/50 border-t border-slate-900">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Next-Gen Features</h2>
            <p className="text-slate-500">Engineered for the modern job market.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
                icon={<Bot size={32} className="text-blue-500" />}
                title="AI Copilot"
                desc="Generate professional summaries, skills, and experience bullets instantly with Gemini 2.5."
            />
            <FeatureCard 
                icon={<Layers size={32} className="text-purple-500" />}
                title="Dynamic Layouts"
                desc="Switch between Modern, Executive, and Minimalist designs with a single click."
            />
            <FeatureCard 
                icon={<Zap size={32} className="text-yellow-500" />}
                title="Live ATS Scoring"
                desc="See your resume strength score update in real-time as you type to ensure maximum visibility."
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 py-20">
        <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-6">
                {testimonials.map((t, i) => (
                    <div key={i} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition">
                        <div className="flex mb-4 text-blue-500">
                            {[...Array(5)].map((_, j) => <Star key={j} size={14} fill="currentColor" />)}
                        </div>
                        <p className="text-slate-300 mb-4 text-sm leading-relaxed">"{t.text}"</p>
                        <p className="text-slate-500 font-bold text-xs uppercase tracking-wider">{t.author}</p>
                    </div>
                ))}
            </div>
        </div>
      </section>

      <footer className="relative z-10 bg-slate-950 py-10 border-t border-slate-900 text-center text-slate-600 text-sm">
        <p className="mb-2">© 2025 NextGen Resume. Powered by Google Gemini.</p>
        <div className="flex justify-center gap-4 mt-4">
            <a href="#" className="hover:text-blue-500 transition">Privacy</a>
            <a href="#" className="hover:text-blue-500 transition">Terms</a>
            <a href="#" className="hover:text-blue-500 transition">Contact</a>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
    <div className="p-8 bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl hover:bg-slate-900 hover:border-blue-500/30 transition-all duration-300 group">
        <div className="mb-6 bg-slate-800 w-16 h-16 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-slate-700">
            {icon}
        </div>
        <h3 className="font-display text-xl font-bold mb-3 text-white group-hover:text-blue-400 transition-colors">{title}</h3>
        <p className="text-slate-400 leading-relaxed">{desc}</p>
    </div>
);

export default LandingPage;