import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Search, 
  X, 
  Users, 
  Briefcase, 
  TrendingUp, 
  Target, 
  Heart, 
  Lightbulb,
  Loader2,
  ChevronRight,
  ExternalLink,
  DollarSign
} from 'lucide-react';
import { investigateCompany } from '../services/gemini';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface CompanyInsightSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CompanyInsightSidebar: React.FC<CompanyInsightSidebarProps> = ({ isOpen, onClose }) => {
  const [companyName, setCompanyName] = useState('');
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleInvestigate = async () => {
    if (!companyName.trim()) return;
    setIsInvestigating(true);
    try {
      const data = await investigateCompany(companyName);
      setReport(data);
    } catch (error) {
      console.error("Investigation failed:", error);
      alert("调查失败，请稍后重试。");
    } finally {
      setIsInvestigating(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-96 bg-white border-l border-zinc-200 h-full overflow-y-auto flex flex-col print:hidden shadow-2xl z-50"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50 sticky top-0 z-10 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-black" />
              <h2 className="font-bold text-lg">企业深度调查</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 flex flex-col gap-8">
            {/* Search Section */}
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="输入企业全称，例如：腾讯、字节跳动..."
                  className="w-full pl-10 pr-4 py-3 bg-zinc-100 border-none rounded-2xl focus:ring-2 focus:ring-black transition-all text-sm"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleInvestigate()}
                />
                <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
              <button
                onClick={handleInvestigate}
                disabled={isInvestigating || !companyName.trim()}
                className="w-full py-3 bg-black text-white rounded-2xl font-semibold hover:bg-zinc-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isInvestigating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>正在深度调查中...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>开始调查</span>
                  </>
                )}
              </button>
            </div>

            {report ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Basic Info */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Users className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">核心团队与概况</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">创始人</div>
                      <div className="text-sm font-semibold">{report.basicInfo.founder}</div>
                    </div>
                    <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">法人代表</div>
                      <div className="text-sm font-semibold">{report.basicInfo.legalRep}</div>
                    </div>
                    <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">成立时间</div>
                      <div className="text-sm font-semibold">{report.basicInfo.establishedDate}</div>
                    </div>
                    <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">总部地点</div>
                      <div className="text-sm font-semibold">{report.basicInfo.headquarters}</div>
                    </div>
                  </div>
                </section>

                {/* Business Evolution */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Briefcase className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">业务演进</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-4 bg-zinc-900 text-white rounded-2xl">
                      <div className="text-[10px] opacity-60 font-medium mb-2 uppercase tracking-wide">核心旧业务</div>
                      <p className="text-sm leading-relaxed">{report.businessEvolution.oldBusiness}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                      <div className="text-[10px] text-emerald-600 font-bold mb-2 uppercase tracking-wide">新业务/增长点</div>
                      <p className="text-sm text-emerald-900 leading-relaxed">{report.businessEvolution.newBusiness}</p>
                    </div>
                    <p className="text-xs text-zinc-500 italic px-1">{report.businessEvolution.transformationSummary}</p>
                  </div>
                </section>

                {/* Financials */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">盈利与财务</span>
                  </div>
                  <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">盈利状况</span>
                      <span className="text-xs px-2 py-1 bg-zinc-200 rounded-lg font-medium">{report.financials.profitability}</span>
                    </div>
                    
                    {report.financials.revenueTrend && report.financials.revenueTrend.length > 0 && (
                      <div className="h-40 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={report.financials.revenueTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                            <XAxis dataKey="year" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis hide />
                            <Tooltip 
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                              labelStyle={{ fontWeight: 'bold', fontSize: '12px' }}
                            />
                            <Line type="monotone" dataKey="value" stroke="#000" strokeWidth={2} dot={{ r: 4, fill: '#000' }} activeDot={{ r: 6 }} />
                          </LineChart>
                        </ResponsiveContainer>
                        <div className="text-[10px] text-center text-zinc-400 mt-2">营收趋势分析 (估算/公开数据)</div>
                      </div>
                    )}
                    
                    <div className="pt-2 border-t border-zinc-200">
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">融资/上市状态</div>
                      <div className="text-sm font-medium">{report.financials.fundingStatus}</div>
                    </div>
                  </div>
                </section>

                {/* Strategy */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Target className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">战略发展方向</span>
                  </div>
                  <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 space-y-3">
                    <div>
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">愿景</div>
                      <p className="text-sm italic">"{report.strategy.vision}"</p>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-400 font-medium mb-1">战略重点</div>
                      <p className="text-sm leading-relaxed">{report.strategy.strategicDirection}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {report.strategy.recentMajorMoves.map((move: string, i: number) => (
                        <div key={i} className="px-2 py-1 bg-white border border-zinc-200 rounded-lg text-[10px] text-zinc-600">
                          {move}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Job Seeker Tips */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Lightbulb className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">求职避坑与建议</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl">
                      <div className="text-[10px] text-orange-600 font-bold mb-2 uppercase tracking-wide">核心看重技能</div>
                      <div className="flex flex-wrap gap-2">
                        {report.jobSeekerTips.keySkillsValued.map((skill: string, i: number) => (
                          <span key={i} className="px-2 py-1 bg-white rounded-md text-[10px] font-medium text-orange-700 border border-orange-200">{skill}</span>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl">
                      <div className="text-[10px] text-zinc-400 font-bold mb-2 uppercase tracking-wide">面试侧重点</div>
                      <ul className="space-y-1">
                        {report.jobSeekerTips.interviewFocus.map((item: string, i: number) => (
                          <li key={i} className="text-xs flex items-start gap-2">
                            <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-zinc-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {report.jobSeekerTips.potentialRisks && (
                      <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
                        <div className="text-[10px] text-red-600 font-bold mb-2 uppercase tracking-wide">潜在风险提示</div>
                        <ul className="space-y-1">
                          {report.jobSeekerTips.potentialRisks.map((risk: string, i: number) => (
                            <li key={i} className="text-xs text-red-900 flex items-start gap-2">
                              <span className="mt-1 w-1 h-1 rounded-full bg-red-400 shrink-0" />
                              <span>{risk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-40">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                  <Building2 className="w-8 h-8" />
                </div>
                <h3 className="font-bold mb-2">准备好深入了解你的目标企业了吗？</h3>
                <p className="text-xs leading-relaxed">
                  输入企业名称，我们将通过实时搜索和 AI 分析，为你提供创始人、业务演进、财务状况及求职建议。
                </p>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
