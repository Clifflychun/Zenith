import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2pdf from 'html2pdf.js';
import { 
  FileText, 
  Sparkles, 
  Download, 
  Type,
  Layout,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Settings2,
  Printer,
  Upload,
  Image as ImageIcon,
  Loader2,
  Mic,
  Search,
  Building2,
  TrendingUp,
  Users,
  Briefcase,
  Globe,
  Newspaper,
  Code2,
  LayoutTemplate,
  Languages
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { RichTextEditor } from './components/RichTextEditor';
import { VoiceInputModal } from './components/VoiceInputModal';
import { DEFAULT_RESUME_HTML } from './constants';
import { RESUME_TEMPLATES, ResumeTemplate } from './data/templates';
import { polishResumeText, matchJD, investigateCompany } from './services/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [content, setContent] = useState(DEFAULT_RESUME_HTML);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Unified Sidebar State
  type PanelType = 'optimizer' | 'voice' | 'investigation' | 'templates' | null;
  const [activePanel, setActivePanel] = useState<PanelType>(null);
  const [templateLang, setTemplateLang] = useState<'cn' | 'en'>('cn');
  const [pendingTemplate, setPendingTemplate] = useState<ResumeTemplate | null>(null);
  
  const [resumeScore, setResumeScore] = useState(85);
  const [margins, setMargins] = useState({ top: 2.5, bottom: 2.5, left: 2.5, right: 2.5 });
  const [isExporting, setIsExporting] = useState(false);
  
  // Company Investigation State
  const [investigationQuery, setInvestigationQuery] = useState('');
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [investigationResult, setInvestigationResult] = useState<any>(null);
  
  // JD Matching State
  const [jdText, setJdText] = useState('');
  const [jdImage, setJdImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<{
    keywords: string[];
    score: number;
    suggestions: { title: string; description: string; example: string }[];
  } | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handlePolish = async () => {
    const selection = window.getSelection()?.toString();
    if (!selection || selection.trim().length === 0) {
      alert("请在文档中选择一段文字进行润色。");
      return;
    }

    setIsPolishing(true);
    try {
      const polished = await polishResumeText(selection);
      if (polished) {
        setContent(prev => prev.replace(selection, polished));
      }
    } catch (error) {
      console.error("润色失败:", error);
    } finally {
      setIsPolishing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    const element = document.querySelector('.tiptap.prose');
    if (!element) return;

    setIsExporting(true);
    
    const opt = {
      margin: 0,
      filename: '我的简历.pdf',
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        letterRendering: true,
        scrollY: 0
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };

    try {
      // Temporarily remove shadow and border for clean export
      const htmlElement = element as HTMLElement;
      const originalStyle = htmlElement.style.cssText;
      const originalClassName = htmlElement.className;
      
      htmlElement.style.boxShadow = 'none';
      htmlElement.style.border = 'none';
      htmlElement.style.margin = '0';
      
      await html2pdf().set(opt).from(htmlElement).save();
      
      // Restore styles
      htmlElement.style.cssText = originalStyle;
      htmlElement.className = originalClassName;
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('导出 PDF 失败，请重试。');
    } finally {
      setIsExporting(false);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setJdImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      alert("请上传图片文件。");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleJDMatch = async () => {
    if (!jdText && !jdImage) {
      alert("请输入岗位 JD 描述或上传 JD 截图。");
      return;
    }

    setIsMatching(true);
    try {
      // Strip HTML tags from content for better matching
      const plainText = content.replace(/<[^>]*>/g, ' ');
      const result = await matchJD(plainText, jdText, jdImage || undefined);
      setMatchResult(result);
      if (result.score) setResumeScore(result.score);
    } catch (error) {
      console.error("JD 匹配失败:", error);
      alert("JD 匹配失败，请稍后重试。");
    } finally {
      setIsMatching(false);
    }
  };

  const handleInsertVoiceContent = (html: string) => {
    // Append to existing content
    setContent(prev => prev + html);
  };

  const handleInvestigate = async () => {
    if (!investigationQuery.trim()) return;
    setIsInvestigating(true);
    try {
      const result = await investigateCompany(investigationQuery);
      setInvestigationResult(result);
    } catch (error) {
      console.error("调查失败:", error);
      alert("企业调查失败，请稍后重试。");
    } finally {
      setIsInvestigating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans selection:bg-black selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-50 flex items-center justify-between px-6 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <FileText className="text-white w-5 h-5" />
          </div>
          <span className="font-semibold tracking-tight text-lg">Zenith 简历</span>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActivePanel(activePanel === 'templates' ? null : 'templates')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              activePanel === 'templates' && !pendingTemplate ? "bg-black text-white shadow-lg shadow-black/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
            )}
          >
            <LayoutTemplate className="w-4 h-4" />
            <span>模版</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActivePanel(activePanel === 'optimizer' ? null : 'optimizer')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              activePanel === 'optimizer' && !pendingTemplate ? "bg-black text-white shadow-lg shadow-black/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            <span>简历优化</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActivePanel(activePanel === 'voice' ? null : 'voice')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              activePanel === 'voice' && !pendingTemplate ? "bg-black text-white shadow-lg shadow-black/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
            )}
          >
            <Mic className="w-4 h-4" />
            <span>语音输入</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActivePanel(activePanel === 'investigation' ? null : 'investigation')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              activePanel === 'investigation' && !pendingTemplate ? "bg-black text-white shadow-lg shadow-black/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900"
            )}
            title="企业背景调查"
          >
            <Search className="w-4 h-4" />
            <span>企业调查</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportPDF}
            disabled={isExporting}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              "bg-black text-white hover:bg-zinc-800 disabled:opacity-50 shadow-lg shadow-black/5"
            )}
          >
            {isExporting ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Download className="w-4 h-4" />
              </motion.div>
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>导出 PDF</span>
          </motion.button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-16 h-screen flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <RichTextEditor content={content} onChange={setContent} margins={margins} setMargins={setMargins} />
        </div>

        <AnimatePresence>
          {activePanel && activePanel !== 'voice' && (
            <motion.aside
              key="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ 
                width: activePanel === 'investigation' ? 450 : 320,
                opacity: 1 
              }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
              className="relative bg-white border-l border-zinc-200 h-full overflow-hidden flex flex-col print:hidden shadow-2xl z-40"
              layout
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePanel}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 overflow-y-auto p-6 flex flex-col gap-6"
                >
                  {activePanel === 'templates' && (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <LayoutTemplate className="w-5 h-5 text-black" />
                          <h2 className="font-bold text-lg">简历模版</h2>
                        </div>
                        <button onClick={() => setActivePanel(null)} className="text-zinc-400 hover:text-black">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl">
                        <button
                          onClick={() => setTemplateLang('cn')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                            templateLang === 'cn' ? "bg-white text-black shadow-sm" : "text-zinc-500 hover:text-black"
                          )}
                        >
                          <Languages className="w-3.5 h-3.5" />
                          <span>中文模版</span>
                        </button>
                        <button
                          onClick={() => setTemplateLang('en')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                            templateLang === 'en' ? "bg-white text-black shadow-sm" : "text-zinc-500 hover:text-black"
                          )}
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>英文模版</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {RESUME_TEMPLATES.map((template) => {
                          const Icon = {
                            Code2,
                            TrendingUp,
                            BarChart3,
                            Users,
                            Building2,
                            Briefcase
                          }[template.icon] || Layout;

                          return (
                            <button
                              key={template.id}
                              onClick={() => setPendingTemplate(template)}
                              className="group relative flex flex-col gap-3 p-4 bg-zinc-50 border border-zinc-100 rounded-2xl hover:border-black hover:bg-white transition-all text-left"
                            >
                              <div className="flex items-center justify-between">
                                <div className="w-10 h-10 bg-white group-hover:bg-black group-hover:text-white rounded-xl flex items-center justify-center shadow-sm transition-all">
                                  <Icon className="w-5 h-5" />
                                </div>
                                <div className="flex gap-1">
                                  {template.keywords.slice(0, 2).map((kw, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-zinc-200/50 text-[8px] font-bold text-zinc-500 rounded-md uppercase tracking-tighter">
                                      {kw}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <div className="text-sm font-bold mb-1">{template.name}</div>
                                <div className="text-[10px] text-zinc-400 line-clamp-2 leading-relaxed">
                                  {template.keywords.join(' · ')}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-auto p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <div className="flex items-center gap-2 text-emerald-700 mb-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-xs font-bold">ATS 友好</span>
                        </div>
                        <p className="text-[10px] text-emerald-600/80 leading-relaxed">
                          所有模版均采用极简主义设计，符合 ATS 简历筛选机制，关键词覆盖率高。
                        </p>
                      </div>
                    </>
                  )}

                  {activePanel === 'investigation' && (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-black" />
                          <h2 className="font-bold text-lg">企业深度调查</h2>
                        </div>
                        <button onClick={() => setActivePanel(null)} className="text-zinc-400 hover:text-black">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div className="relative">
                          <input 
                            type="text"
                            placeholder="输入企业名称，如：腾讯、字节跳动..."
                            className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:border-black transition-all"
                            value={investigationQuery}
                            onChange={(e) => setInvestigationQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleInvestigate()}
                          />
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        </div>
                        <button 
                          onClick={handleInvestigate}
                          disabled={isInvestigating || !investigationQuery.trim()}
                          className="w-full py-3 bg-black text-white rounded-2xl text-sm font-semibold hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isInvestigating ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>正在深度调查中...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>开始调查</span>
                            </>
                          )}
                        </button>
                      </div>

                      {investigationResult && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                          {/* Basic Info */}
                          <section className="space-y-3">
                            <div className="flex items-center gap-2 text-zinc-400">
                              <Users className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">核心团队与法人</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                                <div className="text-[10px] text-zinc-400 font-medium mb-1">创始人</div>
                                <div className="text-sm font-semibold">{investigationResult.basicInfo.founders}</div>
                              </div>
                              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                                <div className="text-[10px] text-zinc-400 font-medium mb-1">法人代表</div>
                                <div className="text-sm font-semibold">{investigationResult.basicInfo.legalRep}</div>
                              </div>
                            </div>
                            <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                              <div className="text-[10px] text-zinc-400 font-medium mb-1">成立时间</div>
                              <div className="text-sm font-semibold">{investigationResult.basicInfo.established}</div>
                            </div>
                          </section>

                          {/* Business Evolution */}
                          <section className="space-y-3">
                            <div className="flex items-center gap-2 text-zinc-400">
                              <Briefcase className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">业务演进</span>
                            </div>
                            <div className="space-y-2">
                              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                                  <div className="text-xs font-bold text-zinc-500">旧业务形式</div>
                                </div>
                                <div className="text-sm leading-relaxed">{investigationResult.business.old}</div>
                              </div>
                              <div className="p-4 bg-black text-white rounded-xl shadow-lg shadow-black/10">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                  <div className="text-xs font-bold text-zinc-400">新业务形式</div>
                                </div>
                                <div className="text-sm leading-relaxed">{investigationResult.business.new}</div>
                              </div>
                            </div>
                          </section>

                          {/* Financials Chart */}
                          <section className="space-y-4">
                            <div className="flex items-center gap-2 text-zinc-400">
                              <TrendingUp className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">盈利与财务趋势</span>
                            </div>
                            <div className="h-64 w-full bg-zinc-50 rounded-2xl p-4 border border-zinc-100">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={investigationResult.financials}>
                                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" />
                                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                  <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: '#F4F4F5' }}
                                  />
                                  <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '10px', paddingBottom: '20px' }} />
                                  <Bar dataKey="revenue" name="营收" fill="#18181B" radius={[4, 4, 0, 0]} />
                                  <Bar dataKey="profit" name="净利润" fill="#10B981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </section>

                          {/* Strategy & Culture */}
                          <section className="space-y-6">
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-zinc-400">
                                <Globe className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">战略方向</span>
                              </div>
                              <div className="text-sm text-zinc-600 leading-relaxed bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                                {investigationResult.strategy}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-zinc-400">
                                <Sparkles className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">企业文化 & 员工评价</span>
                              </div>
                              <div className="text-sm text-zinc-600 leading-relaxed bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                                {investigationResult.culture}
                              </div>
                            </div>
                          </section>

                          {/* News & Tips */}
                          <section className="grid grid-cols-1 gap-6">
                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-zinc-400">
                                <Newspaper className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">近期动态</span>
                              </div>
                              <div className="space-y-2">
                                {investigationResult.recentNews.map((news: string, i: number) => (
                                  <div key={i} className="flex gap-3 items-start p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-1.5 shrink-0" />
                                    <div className="text-xs text-zinc-600">{news}</div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center gap-2 text-zinc-400">
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">求职建议</span>
                              </div>
                              <div className="space-y-2">
                                {investigationResult.jobSeekerTips.map((tip: string, i: number) => (
                                  <div key={i} className="flex gap-3 items-start p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                                    <div className="text-xs text-emerald-800 font-medium">{tip}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </section>
                        </div>
                      )}
                    </>
                  )}

                  {activePanel === 'optimizer' && (
                    <>
                      <div className="flex items-center justify-between">
                        <h2 className="font-bold text-lg">简历优化</h2>
                        <button onClick={() => setActivePanel(null)} className="text-zinc-400 hover:text-black">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>

                      {/* JD Matching Section */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="font-bold text-lg">JD 匹配</h2>
                          <Sparkles className="w-4 h-4 text-zinc-400" />
                        </div>
                        
                        <div className="space-y-3">
                          <textarea 
                            placeholder="粘贴岗位描述 (JD)..."
                            className="w-full h-32 text-xs p-3 border border-zinc-200 rounded-xl focus:outline-none focus:border-black resize-none bg-zinc-50/50"
                            value={jdText}
                            onChange={(e) => setJdText(e.target.value)}
                          />
                          
                          <div className="flex gap-2">
                            <input 
                              type="file" 
                              id="jd-image" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={handleImageUpload}
                            />
                            <label 
                              htmlFor="jd-image"
                              onDragOver={handleDragOver}
                              onDragLeave={handleDragLeave}
                              onDrop={handleDrop}
                              className={cn(
                                "flex-1 flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-dashed transition-all cursor-pointer text-xs",
                                isDragging 
                                  ? "border-black bg-zinc-100/50 scale-[0.98]" 
                                  : "border-zinc-300 hover:border-black text-zinc-500"
                              )}
                            >
                              {jdImage ? (
                                <>
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                  <span className="font-medium">已上传截图</span>
                                  <span className="text-[10px] opacity-50">点击或拖拽更换</span>
                                </>
                              ) : (
                                <>
                                  <ImageIcon className="w-5 h-5" />
                                  <span className="font-medium">上传 JD 截图</span>
                                  <span className="text-[10px] opacity-50">支持点击或拖拽上传</span>
                                </>
                              )}
                            </label>
                            
                            {jdImage && (
                              <button 
                                onClick={() => setJdImage(null)}
                                className="p-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-400"
                              >
                                <AlertCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <button 
                            onClick={handleJDMatch}
                            disabled={isMatching || (!jdText && !jdImage)}
                            className="w-full py-3 bg-black text-white rounded-xl text-sm font-semibold hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {isMatching ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>匹配中...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" />
                                <span>开始匹配</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {matchResult && (
                        <>
                          <div className="h-px bg-zinc-100" />
                          <div className="space-y-3">
                            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">关键技能提取</div>
                            <div className="flex flex-wrap gap-2">
                              {matchResult.keywords.map((kw, i) => (
                                <div key={i} className="px-3 py-1.5 bg-black text-white text-[10px] font-bold rounded-lg tracking-wide uppercase">
                                  {kw}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="h-px bg-zinc-100" />

                          <div className="flex items-center justify-between">
                            <h2 className="font-bold text-lg">综合评估</h2>
                          </div>

                          {/* Score Card */}
                          <div className="bg-zinc-50 rounded-2xl p-6 text-center border border-zinc-100">
                            <div className="text-4xl font-bold mb-1">{resumeScore}</div>
                            <div className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">匹配得分</div>
                            <div className="mt-4 h-2 bg-zinc-200 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${resumeScore}%` }}
                                className="h-full bg-black"
                              />
                            </div>
                          </div>

                          {/* Suggestions */}
                          <div className="space-y-6">
                            {matchResult.suggestions.map((s, i) => (
                              <div key={i} className="flex gap-3">
                                <Sparkles className="w-5 h-5 text-zinc-900 shrink-0 mt-0.5" />
                                <div className="space-y-2 flex-1">
                                  <div className="text-sm font-bold">{s.title || `优化建议 ${i + 1}`}</div>
                                  <div className="text-xs text-zinc-500 leading-relaxed">{s.description}</div>
                                  <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-xl group relative">
                                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">建议范文</div>
                                    <div className="text-xs text-zinc-600 italic leading-relaxed">"{s.example}"</div>
                                    <button 
                                      onClick={() => {
                                        navigator.clipboard.writeText(s.example);
                                      }}
                                      className="absolute top-2 right-2 p-1.5 bg-white border border-zinc-200 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-zinc-50"
                                      title="复制范文"
                                    >
                                      <FileText className="w-3 h-3 text-zinc-400" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Modals & Overlays */}
        <AnimatePresence>
          {pendingTemplate && (
            <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-zinc-100"
              >
                <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6">
                  <LayoutTemplate className="w-6 h-6 text-black" />
                </div>
                <h3 className="text-xl font-bold mb-2">使用此模版？</h3>
                <p className="text-zinc-500 text-sm leading-relaxed mb-8">
                  确定要使用 <span className="text-black font-semibold">"{pendingTemplate.name}"</span> 吗？这将覆盖您当前正在编辑的所有内容，且无法撤销。
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setPendingTemplate(null)}
                    className="flex-1 py-3 rounded-xl text-sm font-bold text-zinc-500 hover:bg-zinc-100 transition-all"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      setContent(pendingTemplate.content[templateLang]);
                      setPendingTemplate(null);
                      setActivePanel(null);
                    }}
                    className="flex-1 py-3 bg-black text-white rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all shadow-lg shadow-black/10"
                  >
                    确认导入
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          {activePanel === 'voice' && (
            <VoiceInputModal 
              key="voice"
              isOpen={true} 
              onClose={() => setActivePanel(null)} 
              onInsert={handleInsertVoiceContent} 
            />
          )}
        </AnimatePresence>
      </main>

      {/* Custom Styles for Tiptap */}
      <style dangerouslySetInnerHTML={{ __html: `
        .ProseMirror {
          font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
          position: relative;
        }
        .ProseMirror h1 { font-size: 2.5rem; font-weight: 300; text-transform: uppercase; padding-bottom: 1rem; margin-bottom: 2rem; }
        .ProseMirror h2 { font-size: 1.25rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; padding-bottom: 0.5rem; margin-top: 3rem; margin-bottom: 1rem; }
        .ProseMirror h3 { font-size: 1.125rem; font-weight: 500; margin-top: 1.5rem; margin-bottom: 0.5rem; }
        .ProseMirror p { line-height: inherit; margin-bottom: 1rem; color: #3f3f46; font-weight: 300; }
        .ProseMirror ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1.5rem; }
        .ProseMirror li { margin-bottom: 0.5rem; color: #3f3f46; font-weight: 300; }
        .ProseMirror hr { border: 0; border-top: 1px solid #e4e4e7; margin: 2rem 0; }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        @media print {
          nav, aside, .MenuBar, .print\:hidden { display: none !important; }
          main { 
            display: block !important; 
            overflow: visible !important; 
            height: auto !important; 
            padding-top: 0 !important;
          }
          .flex-1 { 
            display: block !important; 
            overflow: visible !important; 
            height: auto !important; 
          }
          .overflow-y-auto { 
            overflow: visible !important; 
            height: auto !important; 
          }
          .ProseMirror {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            min-height: 0 !important;
            position: relative !important;
          }
          body { 
            background: white !important; 
            overflow: visible !important;
          }
          .pt-16 { padding-top: 0 !important; }
        }
      `}} />
    </div>
  );
}
