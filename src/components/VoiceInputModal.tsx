import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  Square, 
  X, 
  Sparkles, 
  Copy, 
  Check, 
  FilePlus, 
  Loader2,
  RefreshCw,
  ChevronRight,
  User,
  Briefcase,
  GraduationCap,
  Wrench
} from 'lucide-react';
import { processVoiceInput } from '../services/gemini';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VoiceInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (content: string) => void;
}

export function VoiceInputModal({ isOpen, onClose, onInsert }: VoiceInputModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  const [isStarting, setIsStarting] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'zh-CN';

        recognitionRef.current.onstart = () => {
          setIsStarting(false);
          setIsRecording(true);
        };

        recognitionRef.current.onresult = (event: any) => {
          let currentInterim = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }
          
          if (finalTranscript) {
            setTranscript(prev => prev + finalTranscript);
            setInterimTranscript('');
          } else {
            setInterimTranscript(currentInterim);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          if (event.error === 'not-allowed') {
            console.error('Speech recognition error', event.error);
            setIsRecording(false);
            alert('无法访问麦克风。请在浏览器设置中允许此应用访问麦克风。');
          } else if (event.error === 'network') {
            console.error('Speech recognition error', event.error);
            setIsRecording(false);
            alert('网络连接错误，请检查网络后重试。');
          } else if (event.error === 'no-speech') {
            setIsRecording(false);
            // Ignore no-speech errors as they are common and often harmless
          } else if (event.error === 'aborted') {
            // Aborted is often normal when stopping or if there's a conflict
            console.log('Speech recognition aborted');
            setIsRecording(false);
          } else {
            console.error('Speech recognition error', event.error);
            setIsRecording(false);
            alert(`语音识别出错: ${event.error}`);
          }
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
          setIsStarting(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (isStarting) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      setResult(null);
      try {
        setIsStarting(true);
        recognitionRef.current?.start();
      } catch (err) {
        console.error('Failed to start recognition', err);
        setIsStarting(false);
      }
    }
  };

  const handleProcess = async () => {
    if (!transcript.trim()) return;
    
    setIsProcessing(true);
    try {
      const data = await processVoiceInput(transcript);
      setResult(data);
    } catch (error) {
      console.error('Processing failed', error);
      alert('AI 处理失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const generateToDocument = () => {
    if (!result) return;

    let html = '';
    
    if (result.summary) {
      html += `<h2>个人总结</h2><hr />`;
      html += `<p>${result.summary}</p>`;
    }

    if (result.experience && result.experience.length > 0) {
      html += `<h2>工作经历</h2><hr />`;
      result.experience.forEach((exp: any) => {
        html += `<h3>${exp.role} | ${exp.company}</h3>`;
        html += `<p><em>${exp.period}</em></p>`;
        html += `<ul>`;
        exp.description.forEach((desc: string) => {
          html += `<li>${desc}</li>`;
        });
        html += `</ul>`;
      });
    }

    if (result.education && result.education.length > 0) {
      html += `<h2>教育背景</h2><hr />`;
      result.education.forEach((edu: any) => {
        html += `<p><strong>${edu.school}</strong> - ${edu.degree} (${edu.period})</p>`;
      });
    }

    if (result.skills && result.skills.length > 0) {
      html += `<h2>专业技能</h2><hr />`;
      html += `<p>${result.skills.join('、')}</p>`;
    }

    onInsert(html);
    onClose();
  };

  const handleClose = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    }
    onClose();
  };

  return (
    <motion.aside
      key="voice-panel"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="w-80 bg-white border-l border-zinc-200 h-full overflow-y-auto flex flex-col print:hidden shadow-2xl z-40"
    >
      {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50 sticky top-0 z-10 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
                <Mic className="text-white w-3.5 h-3.5" />
              </div>
              <h2 className="font-bold text-base">语音输入助手</h2>
            </div>
            <button onClick={handleClose} className="p-1.5 hover:bg-zinc-100 rounded-full transition-colors">
              <ChevronRight className="w-5 h-5 text-zinc-400" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 space-y-8 no-scrollbar">
            {!result ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <p className="text-zinc-500 text-xs leading-relaxed">
                    说出你的工作经历、技能或教育背景，AI 将为你自动整理。
                  </p>
                </div>

                {/* Recording Area */}
                <div className="relative flex flex-col items-center justify-center p-8 bg-zinc-50 rounded-2xl border-2 border-dashed border-zinc-200">
                  <AnimatePresence>
                    {isRecording && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      >
                        <div className="w-24 h-24 bg-black/5 rounded-full animate-ping" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    onClick={toggleRecording}
                    className={cn(
                      "relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg",
                      isRecording ? "bg-red-500 hover:bg-red-600" : "bg-black hover:bg-zinc-800"
                    )}
                  >
                    {isRecording ? (
                      <Square className="text-white w-6 h-6 fill-current" />
                    ) : (
                      <Mic className="text-white w-6 h-6" />
                    )}
                  </button>

                  <div className="mt-4 text-center">
                    <span className={cn(
                      "text-xs font-medium",
                      isRecording ? "text-red-500 animate-pulse" : "text-zinc-400"
                    )}>
                      {isRecording ? "正在倾听..." : "点击开始录音"}
                    </span>
                  </div>
                </div>

                {/* Transcript Area */}
                {transcript && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">实时转写内容</span>
                      <button onClick={() => setTranscript('')} className="text-[10px] text-zinc-400 hover:text-red-500 underline">清空内容</button>
                    </div>
                    <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-xs leading-relaxed min-h-[80px]">
                      {transcript}
                      {interimTranscript && (
                        <span className="text-zinc-400 italic">{interimTranscript}</span>
                      )}
                    </div>
                    
                    <button
                      onClick={handleProcess}
                      disabled={isProcessing || !transcript.trim()}
                      className="w-full h-12 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all disabled:opacity-50 text-sm overflow-hidden"
                    >
                      <AnimatePresence mode="wait">
                        {isProcessing ? (
                          <motion.div
                            key="loading"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-2"
                          >
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>AI 正在梳理中...</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="idle"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-2"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>AI 结构化整理</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-600">
                    <Check className="w-4 h-4" />
                    <span className="font-bold text-sm">整理完成！</span>
                  </div>
                  <button 
                    onClick={() => setResult(null)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-black"
                  >
                    <RefreshCw className="w-3 h-3" />
                    重新录制
                  </button>
                </div>

                {/* Result Sections */}
                <div className="grid gap-4">
                  {/* Summary */}
                  {result.summary && (
                    <ResultCard 
                      icon={<User className="w-3.5 h-3.5" />}
                      title="个人总结"
                      content={result.summary}
                      onCopy={() => copyToClipboard(result.summary, 'summary')}
                      isCopied={copiedField === 'summary'}
                    />
                  )}

                  {/* Experience */}
                  {result.experience?.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-zinc-400 px-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">工作经历</span>
                      </div>
                      {result.experience.map((exp: any, idx: number) => (
                        <ResultCard 
                          key={idx}
                          title={`${exp.role} @ ${exp.company}`}
                          subtitle={exp.period}
                          content={exp.description.join('\n')}
                          onCopy={() => copyToClipboard(`${exp.role} @ ${exp.company}\n${exp.period}\n${exp.description.join('\n')}`, `exp-${idx}`)}
                          isCopied={copiedField === `exp-${idx}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {result.education?.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-zinc-400 px-1">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">教育背景</span>
                      </div>
                      {result.education.map((edu: any, idx: number) => (
                        <ResultCard 
                          key={idx}
                          title={edu.school}
                          subtitle={`${edu.degree} | ${edu.period}`}
                          onCopy={() => copyToClipboard(`${edu.school}\n${edu.degree} | ${edu.period}`, `edu-${idx}`)}
                          isCopied={copiedField === `edu-${idx}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Skills */}
                  {result.skills?.length > 0 && (
                    <ResultCard 
                      icon={<Wrench className="w-3.5 h-3.5" />}
                      title="专业技能"
                      content={result.skills.join('、')}
                      onCopy={() => copyToClipboard(result.skills.join('、'), 'skills')}
                      isCopied={copiedField === 'skills'}
                    />
                  )}
                </div>

                {/* Actions */}
                <div className="pt-4 flex gap-3 sticky bottom-0 bg-white pb-6">
                  <button
                    onClick={generateToDocument}
                    className="flex-1 py-3 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all text-sm"
                  >
                    <FilePlus className="w-4 h-4" />
                    <span>直接生成到文档</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
  );
}

function ResultCard({ icon, title, subtitle, content, onCopy, isCopied }: any) {
  return (
    <div className="group relative bg-zinc-50 rounded-2xl p-4 border border-zinc-100 hover:border-zinc-300 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {icon && <span className="text-zinc-400">{icon}</span>}
            <h3 className="font-bold text-sm">{title}</h3>
          </div>
          {subtitle && <p className="text-[10px] text-zinc-400 font-medium">{subtitle}</p>}
          {content && <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line mt-2">{content}</p>}
        </div>
        <button 
          onClick={onCopy}
          className={cn(
            "p-2 rounded-lg transition-all",
            isCopied ? "bg-emerald-100 text-emerald-600" : "bg-white text-zinc-400 hover:text-black shadow-sm opacity-0 group-hover:opacity-100"
          )}
        >
          {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
