
import React, { useState, useRef, useEffect, useCallback } from 'react';
import EditorPanel from './components/EditorPanel';
import PreviewCanvas from './components/PreviewCanvas';
import { TemplateState, DEFAULT_STATE } from './types';
import { suggestTitles, generateTitleFromImage, analyzeThumbnailDesign, AnalysisLength, getCTRScore, CTRResult, analyzeSkillDevelopment, SkillGrowthResult } from './services/geminiService';

const LANGUAGES = [
  { code: 'English', name: 'English', flag: '🇺🇸', dir: 'ltr' },
  { code: 'Arabic', name: 'العربية', flag: '🇦🇪', dir: 'rtl' },
];

const App: React.FC = () => {
  const [state, setState] = useState<TemplateState>(() => {
    const saved = localStorage.getItem('tubefram_state_v3');
    return saved ? JSON.parse(saved) : DEFAULT_STATE;
  });
  
  const [topic, setTopic] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [isAnalyzingDesign, setIsAnalyzingDesign] = useState(false);
  const [designFeedback, setDesignFeedback] = useState<string | null>(null);
  
  const [isAuditingCTR, setIsAuditingCTR] = useState(false);
  const [ctrResult, setCtrResult] = useState<CTRResult | null>(null);

  const [isAnalyzingSkills, setIsAnalyzingSkills] = useState(false);
  const [skillResult, setSkillResult] = useState<SkillGrowthResult | null>(null);
  
  const [bgImageObj, setBgImageObj] = useState<HTMLImageElement | null>(null);
  const [logoImageObj, setLogoImageObj] = useState<HTMLImageElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentLangObj = LANGUAGES.find(l => l.code === selectedLanguage) || LANGUAGES[0];
  const isRTL = currentLangObj.dir === 'rtl';

  useEffect(() => {
    localStorage.setItem('tubefram_state_v3', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (state.backgroundImg) {
      const img = new Image();
      img.src = state.backgroundImg;
      img.onload = () => setBgImageObj(img);
    } else {
      setBgImageObj(null);
    }
  }, [state.backgroundImg]);

  useEffect(() => {
    if (state.channelLogo) {
      const img = new Image();
      img.src = state.channelLogo;
      img.onload = () => setLogoImageObj(img);
    } else {
      setLogoImageObj(null);
    }
  }, [state.channelLogo]);

  const handleUpdate = useCallback((newState: Partial<TemplateState>) => {
    setState(prev => ({ ...prev, ...newState }));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, key: 'backgroundImg' | 'channelLogo') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        handleUpdate({ [key]: dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `TubeFrame_PRO_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  const fetchTopicSuggestions = async () => {
    if (!topic) return;
    setLoadingSuggestions(true);
    const results = await suggestTitles(topic, selectedLanguage);
    setSuggestions(results);
    setLoadingSuggestions(false);
  };

  const analyzeImageForTitle = async () => {
    if (!state.backgroundImg) {
      alert(isRTL ? "يرجى تحميل صورة خلفية أولاً!" : "Please upload a background image first!");
      return;
    }
    setIsAnalyzingImage(true);
    setLoadingSuggestions(true);
    const results = await generateTitleFromImage(state.backgroundImg, selectedLanguage);
    setSuggestions(results);
    setLoadingSuggestions(false);
    setIsAnalyzingImage(false);
  };

  const handleAnalyzeDesign = async (length: AnalysisLength) => {
    if (!state.backgroundImg) return;
    setIsAnalyzingDesign(true);
    const feedback = await analyzeThumbnailDesign(state.backgroundImg, length, selectedLanguage);
    setDesignFeedback(feedback);
    setIsAnalyzingDesign(false);
  };

  const handleAuditCTR = async () => {
    if (!state.backgroundImg) return;
    setIsAuditingCTR(true);
    const result = await getCTRScore(state.backgroundImg, selectedLanguage);
    setCtrResult(result);
    setIsAuditingCTR(false);
  };

  const handleAnalyzeSkills = async () => {
    if (!state.backgroundImg) return;
    setIsAnalyzingSkills(true);
    const result = await analyzeSkillDevelopment(state.backgroundImg, selectedLanguage);
    setSkillResult(result);
    setIsAnalyzingSkills(false);
  };

  return (
    <div className={`flex flex-col lg:flex-row h-screen w-screen overflow-hidden bg-[#050505] text-slate-200 ${isRTL ? 'font-arabic' : ''}`} dir={currentLangObj.dir}>
      <EditorPanel 
        state={state} 
        onUpdate={handleUpdate}
        onUploadBackground={(e) => handleFileUpload(e, 'backgroundImg')}
        onUploadLogo={(e) => handleFileUpload(e, 'channelLogo')}
        onDownload={downloadFrame}
        onAnalyzeDesign={handleAnalyzeDesign}
        isAnalyzingDesign={isAnalyzingDesign}
        designFeedback={designFeedback}
        onAuditCTR={handleAuditCTR}
        isAuditingCTR={isAuditingCTR}
        ctrResult={ctrResult}
        onAnalyzeSkills={handleAnalyzeSkills}
        isAnalyzingSkills={isAnalyzingSkills}
        skillResult={skillResult}
        language={selectedLanguage}
      />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top AI Bar */}
        <div className="px-8 py-4 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-2xl z-20 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 group max-w-2xl">
              <div className={`absolute inset-y-0 ${isRTL ? 'right-4' : 'left-4'} flex items-center pointer-events-none`}>
                <svg className="w-4 h-4 text-slate-500 group-focus-within:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <input 
                type="text"
                placeholder={isRTL ? "ما هو موضوع الفيديو الخاص بك؟" : "What's your video topic?"}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                dir="auto"
                className={`w-full bg-white/5 border border-white/5 rounded-2xl ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-600/50 focus:bg-white/10 transition-all placeholder:text-slate-600`}
              />
            </div>
            
            <button 
              onClick={fetchTopicSuggestions}
              disabled={loadingSuggestions || !topic}
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.1em] transition-all active:scale-95 whitespace-nowrap"
            >
              {loadingSuggestions && !isAnalyzingImage ? (isRTL ? 'جاري العمل...' : 'Working...') : (isRTL ? 'أفكار المواضيع' : 'Topic Ideas')}
            </button>

            <button 
              onClick={analyzeImageForTitle}
              disabled={loadingSuggestions || !state.backgroundImg}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-30 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.1em] transition-all shadow-lg shadow-red-600/10 active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              {isAnalyzingImage ? (
                <>
                  <svg className="animate-spin h-3 w-3 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  {isRTL ? 'جاري الفحص...' : 'Scanning...'}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                  {isRTL ? 'تحليل الصورة' : 'AI Analysis'}
                </>
              )}
            </button>
          </div>

          <div className="flex bg-white/5 rounded-2xl p-1 border border-white/5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelectedLanguage(lang.code)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  selectedLanguage === lang.code 
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col relative bg-[#0f0f0f] pattern-grid">
          <PreviewCanvas 
            state={state} 
            canvasRef={canvasRef} 
            bgImageObj={bgImageObj} 
            logoImageObj={logoImageObj} 
            isRTL={isRTL}
          />
          
          {/* AI Suggestions Sidebar/Overlay */}
          {suggestions.length > 0 && (
            <div className={`absolute bottom-8 ${isRTL ? 'left-8' : 'right-8'} w-80 animate-in fade-in slide-in-from-bottom-8 duration-700 z-30 text-start`}>
              <div className="bg-[#151515]/95 backdrop-blur-3xl border border-white/10 p-6 rounded-[2rem] shadow-2xl shadow-black/50 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-50"></div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{isAnalyzingImage ? (isRTL ? 'ذكاء بصري' : 'Visual Intelligence') : (isRTL ? 'عناوين مقترحة' : 'Suggested Titles')}</h4>
                  </div>
                  <button onClick={() => setSuggestions([])} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                    <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-2 pl-2">
                  {suggestions.map((s, i) => (
                    <button 
                      key={i} 
                      onClick={() => {
                        const newElements = { ...state.elements };
                        newElements.title = { ...newElements.title, text: s };
                        handleUpdate({ elements: newElements });
                      }}
                      className={`w-full text-start p-4 rounded-2xl bg-white/5 hover:bg-red-600/10 text-[13px] text-slate-300 transition-all border border-transparent hover:border-red-500/20 leading-relaxed font-medium group/item`}
                    >
                      <span className="text-slate-600 mr-2 ml-2 font-mono group-hover/item:text-red-500">0{i+1}</span> {s}
                    </button>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-white/5 text-[9px] text-slate-600 text-center font-bold uppercase tracking-widest">
                  {isRTL ? 'اضغط للتطبيق تلقائياً' : 'Tap to apply automatically'}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e1e1e; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #333; }
        
        .pattern-grid {
          background-image: radial-gradient(#ffffff05 1px, transparent 1px);
          background-size: 32px 32px;
        }

        @keyframes pulse-soft {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        
        /* RTL Adjustments */
        [dir="rtl"] .text-start { text-align: right; }
        [dir="ltr"] .text-start { text-align: left; }
      `}</style>
    </div>
  );
};

export default App;
