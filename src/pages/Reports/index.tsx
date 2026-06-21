import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Minus,
  Download,
  BarChart3,
  PieChart,
  FileText,
  Calendar,
  ChevronDown,
  ChevronRight,
  Building,
  User,
  X,
  Eye,
  ArrowUpDown,
  Target,
  AlertCircle,
  CheckCircle2,
  Activity,
  BarChart,
  FolderKanban,
  Search,
  Filter,
} from 'lucide-react';
import {
  BarChart as RechartsBar,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend,
  ComposedChart,
  Area,
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { classNames, formatPercent } from '@/utils';
import type { QualityScore, TrendPoint } from '@/types';

const CHART_COLORS = ['#0F4C5C', '#3A91A2', '#D4A574', '#E8923C', '#2D8A53', '#C94A4A', '#6B7280', '#ADB5BD'];

const MONTH_OPTIONS = [
  { value: '2026-06', label: '2026年6月' },
  { value: '2026-05', label: '2026年5月' },
  { value: '2026-04', label: '2026年4月' },
  { value: '2026-03', label: '2026年3月' },
  { value: '2026-02', label: '2026年2月' },
  { value: '2026-01', label: '2026年1月' },
];

export default function Reports() {
  const navigate = useNavigate();
  const {
    storeRankings,
    doctorRankings,
    generateReportFile,
    setCurrentMonth,
    getReportByMonth,
    getTrendForSubject,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<'ranking' | 'report'>('ranking');
  const [rankType, setRankType] = useState<'store' | 'doctor'>('store');
  const [selectedMonth, setSelectedMonth] = useState('2026-06');
  const [reportSection, setReportSection] = useState<'overview' | 'attribution' | 'effect'>('overview');

  const [drillOpen, setDrillOpen] = useState(false);
  const [drillItem, setDrillItem] = useState<{ item: QualityScore; type: 'store' | 'doctor' } | null>(null);

  const rankings = rankType === 'store' ? storeRankings : doctorRankings;
  const currentReport = getReportByMonth(selectedMonth);
  const monthLabel = (() => {
    const [y, m] = selectedMonth.split('-');
    return `${y}年${parseInt(m)}月`;
  })();

  const trendData: TrendPoint[] = useMemo(() => {
    if (!drillItem) return [];
    return getTrendForSubject(drillItem.item.id, drillItem.type, drillItem.item.name);
  }, [drillItem, getTrendForSubject]);

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month);
    setCurrentMonth(month);
  };

  const handleExportReport = () => {
    const { content, filename } = generateReportFile(selectedMonth);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDrillClick = (item: QualityScore, type: 'store' | 'doctor') => {
    setDrillItem({ item, type });
    setDrillOpen(true);
  };

  const handleJumpToRectification = (month: string) => {
    navigate('/rectification');
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return 'bg-accent-400 text-white';
    if (rank === 2) return 'bg-ink-400 text-white';
    if (rank === 3) return 'bg-warning-500 text-white';
    return 'bg-ink-100 text-ink-600';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-success-500" />;
    if (trend === 'down') return <TrendingDown className="w-3.5 h-3.5 text-danger-500" />;
    return <Minus className="w-3.5 h-3.5 text-ink-400" />;
  };

  return (
    <div className="space-y-6 animate-slide-up relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">排行报表</h1>
          <p className="text-sm text-ink-500 mt-1">质控评分排行、趋势钻取与总部月度汇报</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="appearance-none pl-3 pr-9 py-2 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400 bg-white cursor-pointer min-w-[130px]"
            >
              {MONTH_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-ink-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button
            onClick={handleExportReport}
            className="btn-primary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出简报
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 bg-ink-50 rounded-sm p-1 w-fit">
        <button
          onClick={() => setActiveTab('ranking')}
          className={classNames(
            'px-4 py-2 text-sm rounded-sm transition-colors flex items-center gap-2',
            activeTab === 'ranking'
              ? 'bg-white text-primary-600 shadow-sm font-medium'
              : 'text-ink-500 hover:text-ink-700'
          )}
        >
          <Trophy className="w-4 h-4" />
          质控排行
        </button>
        <button
          onClick={() => { setActiveTab('report'); setReportSection('overview'); }}
          className={classNames(
            'px-4 py-2 text-sm rounded-sm transition-colors flex items-center gap-2',
            activeTab === 'report'
              ? 'bg-white text-primary-600 shadow-sm font-medium'
              : 'text-ink-500 hover:text-ink-700'
          )}
        >
          <FileText className="w-4 h-4" />
          月度简报
        </button>
      </div>

      {activeTab === 'ranking' ? (
        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-1">
            <div className="card-static p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="section-title flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-accent-500" />
                  排行榜
                </h3>
                <span className="text-xs text-ink-400">点击行 → 趋势钻取</span>
              </div>
              
              <div className="flex items-center gap-2 mb-5 bg-ink-50 rounded-sm p-1">
                <button
                  onClick={() => setRankType('store')}
                  className={classNames(
                    'flex-1 px-3 py-2 text-sm rounded-sm transition-colors flex items-center justify-center gap-1.5',
                    rankType === 'store'
                      ? 'bg-white text-primary-600 shadow-sm font-medium'
                      : 'text-ink-500 hover:text-ink-700'
                  )}
                >
                  <Building className="w-4 h-4" />
                  门店排行
                </button>
                <button
                  onClick={() => setRankType('doctor')}
                  className={classNames(
                    'flex-1 px-3 py-2 text-sm rounded-sm transition-colors flex items-center justify-center gap-1.5',
                    rankType === 'doctor'
                      ? 'bg-white text-primary-600 shadow-sm font-medium'
                      : 'text-ink-500 hover:text-ink-700'
                  )}
                >
                  <User className="w-4 h-4" />
                  医生排行
                </button>
              </div>

              <div className="space-y-2">
                {rankings.slice(0, 10).map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => handleDrillClick(item, rankType)}
                    className={classNames(
                      'flex items-center gap-3 p-3 rounded-sm transition-all cursor-pointer border border-transparent',
                      idx < 3 ? 'bg-gradient-to-r from-primary-50/50 to-transparent hover:border-primary-200' : 'hover:bg-ink-50 hover:border-ink-200'
                    )}
                  >
                    <div className={classNames(
                      'w-7 h-7 rounded-sm flex items-center justify-center text-sm font-bold flex-shrink-0',
                      getRankBadge(item.rank)
                    )}>
                      {item.rank}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-900 text-sm truncate">{item.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-1.5 bg-ink-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full"
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                        <span className="text-xs text-ink-600 font-medium w-10 text-right">
                          {item.score.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0 flex items-center gap-1">
                      {getTrendIcon(item.trend)}
                      <span className={classNames(
                        'text-xs font-medium',
                        item.trend === 'up' && 'text-success-600',
                        item.trend === 'down' && 'text-danger-600',
                        item.trend === 'flat' && 'text-ink-400'
                      )}>
                        {item.trendValue > 0 ? '+' : ''}{item.trendValue}%
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-ink-300 ml-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-2 space-y-5">
            <div className="card-static p-5">
              <h3 className="section-title mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary-600" />
                {rankType === 'store' ? '门店质控评分对比' : '医生质控评分对比'}
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBar data={rankings.slice(0, 8)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                    <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #E9ECEF',
                        borderRadius: '4px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        fontSize: '12px',
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}分`, '质控评分']}
                    />
                    <Bar dataKey="score" fill="#0F4C5C" radius={[4, 4, 0, 0]} barSize={32} />
                  </RechartsBar>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="card-static p-5">
                <h4 className="font-medium text-ink-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success-600" />
                  合格率排名
                </h4>
                <div className="space-y-3">
                  {rankings.slice(0, 5).map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <span className="text-xs text-ink-400 w-5">{idx + 1}</span>
                      <span className="text-sm text-ink-700 flex-1 truncate">{item.name}</span>
                      <span className="text-sm font-medium text-success-600">
                        {formatPercent(item.passRate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="card-static p-5">
                <h4 className="font-medium text-ink-900 mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-warning-600" />
                  整改率排名
                </h4>
                <div className="space-y-3">
                  {[...rankings].sort((a, b) => a.rectificationRate - b.rectificationRate).slice(0, 5).map((item, idx) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <span className="text-xs text-ink-400 w-5">{idx + 1}</span>
                      <span className="text-sm text-ink-700 flex-1 truncate">{item.name}</span>
                      <span className="text-sm font-medium text-warning-600">
                        {formatPercent(item.rectificationRate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="card-static p-5 bg-gradient-to-r from-primary-50 via-white to-accent-50/50 flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 font-medium tracking-wider mb-1">医美影像质控总部月度汇报</p>
              <h2 className="text-2xl font-bold text-ink-900 font-serif flex items-center gap-3">
                {monthLabel}
                <span className="text-sm font-normal text-ink-500">{selectedMonth}</span>
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center px-4 border-r border-ink-200">
                <p className="text-xs text-ink-500">门店</p>
                <p className="text-lg font-semibold text-ink-900 font-serif">{currentReport.storeCount}</p>
              </div>
              <div className="text-center px-4 border-r border-ink-200">
                <p className="text-xs text-ink-500">医生</p>
                <p className="text-lg font-semibold text-ink-900 font-serif">{currentReport.doctorCount}</p>
              </div>
              <div className="text-center px-4">
                <p className="text-xs text-ink-500">质检次数</p>
                <p className="text-lg font-semibold text-ink-900 font-serif">{currentReport.inspectionCount}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setReportSection('overview')}
              className={classNames(
                'px-5 py-2.5 text-sm rounded-sm transition-all border flex items-center gap-2',
                reportSection === 'overview'
                  ? 'bg-primary-600 text-white border-primary-600 font-medium shadow-sm'
                  : 'bg-white text-ink-600 border-ink-200 hover:border-primary-300 hover:text-primary-600'
              )}
            >
              <Target className="w-4 h-4" />
              一、经营概览
            </button>
            <button
              onClick={() => setReportSection('attribution')}
              className={classNames(
                'px-5 py-2.5 text-sm rounded-sm transition-all border flex items-center gap-2',
                reportSection === 'attribution'
                  ? 'bg-primary-600 text-white border-primary-600 font-medium shadow-sm'
                  : 'bg-white text-ink-600 border-ink-200 hover:border-primary-300 hover:text-primary-600'
              )}
            >
              <AlertCircle className="w-4 h-4" />
              二、问题归因
            </button>
            <button
              onClick={() => setReportSection('effect')}
              className={classNames(
                'px-5 py-2.5 text-sm rounded-sm transition-all border flex items-center gap-2',
                reportSection === 'effect'
                  ? 'bg-primary-600 text-white border-primary-600 font-medium shadow-sm'
                  : 'bg-white text-ink-600 border-ink-200 hover:border-primary-300 hover:text-primary-600'
              )}
            >
              <Activity className="w-4 h-4" />
              三、整改成效
            </button>
          </div>

          {reportSection === 'overview' && (
            <div className="space-y-5 animate-slide-up">
              <div className="grid grid-cols-4 gap-5">
                <div className="stat-card">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-ink-600 mb-2">总病例数</p>
                    <BarChart3 className="w-5 h-5 text-primary-400" />
                  </div>
                  <p className="text-3xl font-semibold text-ink-900 font-serif">{currentReport.totalCases.toLocaleString()}</p>
                  <p className="text-xs text-success-600 mt-2">↑ {(8 + (selectedMonth.charCodeAt(8) % 6)).toFixed(1)}% 较上月</p>
                </div>
                <div className="stat-card">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-ink-600 mb-2">总照片数</p>
                    <BarChart className="w-5 h-5 text-accent-400" />
                  </div>
                  <p className="text-3xl font-semibold text-ink-900 font-serif">{currentReport.totalPhotos.toLocaleString()}</p>
                  <p className="text-xs text-success-600 mt-2">↑ {(5 + (selectedMonth.charCodeAt(7) % 4)).toFixed(1)}% 较上月</p>
                </div>
                <div className="stat-card">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-ink-600 mb-2">整体合格率</p>
                    <CheckCircle2 className="w-5 h-5 text-success-400" />
                  </div>
                  <p className="text-3xl font-semibold text-primary-600 font-serif">{formatPercent(currentReport.overallPassRate)}</p>
                  <p className="text-xs text-success-600 mt-2">↑ {(1 + (selectedMonth.charCodeAt(8) % 3) * 0.4).toFixed(1)}% 较上月</p>
                </div>
                <div className="stat-card">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-ink-600 mb-2">整改完成率</p>
                    <Target className="w-5 h-5 text-warning-400" />
                  </div>
                  <p className="text-3xl font-semibold text-success-600 font-serif">
                    {formatPercent((currentReport.completionCount / currentReport.rectificationCount) * 100)}
                  </p>
                  <p className="text-xs text-success-600 mt-2">↑ {(3 + (selectedMonth.charCodeAt(7) % 5)).toFixed(1)}% 较上月</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-5">
                <div className="card-static p-5">
                  <p className="text-xs text-ink-500 mb-1">质检次数</p>
                  <p className="text-2xl font-semibold text-ink-900 font-serif">{currentReport.inspectionCount}</p>
                  <p className="text-xs text-ink-400 mt-1">本月累计</p>
                </div>
                <div className="card-static p-5">
                  <p className="text-xs text-ink-500 mb-1">整改任务数</p>
                  <p className="text-2xl font-semibold text-warning-600 font-serif">{currentReport.rectificationCount}</p>
                  <p className="text-xs text-ink-400 mt-1">待审核 {currentReport.rectificationCount - currentReport.completionCount}</p>
                </div>
                <div className="card-static p-5">
                  <p className="text-xs text-ink-500 mb-1">完成整改数</p>
                  <p className="text-2xl font-semibold text-success-600 font-serif">{currentReport.completionCount}</p>
                  <p className="text-xs text-ink-400 mt-1">按期结案</p>
                </div>
                <div className="card-static p-5">
                  <p className="text-xs text-ink-500 mb-1">TOP 门店</p>
                  <p className="text-2xl font-semibold text-primary-600 font-serif truncate">{currentReport.topStores[0]?.name}</p>
                  <p className="text-xs text-ink-400 mt-1">{currentReport.topStores[0]?.score.toFixed(1)}分</p>
                </div>
              </div>

              <div className="card-static p-5">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-600" />
                  月度质控趋势（近6个月）
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={currentReport.trendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCaseCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D4A574" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#D4A574" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                      <YAxis yAxisId="left" domain={[70, 100]} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #E9ECEF',
                          borderRadius: '4px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          fontSize: '12px',
                        }}
                      />
                      <Legend />
                      <Area yAxisId="right" type="monotone" dataKey="caseCount" name="病例数" fill="url(#colorCaseCount)" stroke="#D4A574" strokeWidth={1.5} />
                      <Line yAxisId="left" type="monotone" dataKey="passRate" stroke="#0F4C5C" strokeWidth={2.5} dot={{ fill: '#0F4C5C', r: 4 }} name="合格率(%)" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {reportSection === 'attribution' && (
            <div className="space-y-5 animate-slide-up">
              <div className="card-static p-5">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-danger-600" />
                  问题分类占比
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    {currentReport.issueStats.map((item, idx) => (
                      <div key={item.category} className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></div>
                        <span className="text-sm text-ink-700 w-28 flex-shrink-0">{item.category}</span>
                        <div className="flex-1 h-2.5 bg-ink-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ 
                              width: `${item.percentage}%`,
                              backgroundColor: CHART_COLORS[idx % CHART_COLORS.length]
                            }}
                          />
                        </div>
                        <span className="text-sm font-medium text-ink-900 w-12 text-right">{item.count}次</span>
                        <span className="text-xs text-ink-500 w-12 text-right bg-ink-50 px-1.5 py-0.5 rounded">{item.percentage}%</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-ink-50 rounded-sm p-5 border border-ink-100">
                    <h4 className="font-medium text-ink-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-warning-600" />
                      本月 TOP 重点问题
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-danger-50 rounded-sm border border-danger-100">
                        <span className="w-6 h-6 rounded bg-danger-500 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">1</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-semibold text-ink-900">{currentReport.issueStats[0]?.category}</p>
                            <span className="text-sm font-bold text-danger-600">{currentReport.issueStats[0]?.percentage}%</span>
                          </div>
                          <p className="text-xs text-ink-500">{currentReport.issueStats[0]?.count}次 · 各门店需重点整改</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-warning-50 rounded-sm border border-warning-100">
                        <span className="w-6 h-6 rounded bg-warning-500 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">2</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-semibold text-ink-900">{currentReport.issueStats[1]?.category}</p>
                            <span className="text-sm font-bold text-warning-600">{currentReport.issueStats[1]?.percentage}%</span>
                          </div>
                          <p className="text-xs text-ink-500">{currentReport.issueStats[1]?.count}次 · 需加强培训督导</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-primary-50 rounded-sm border border-primary-100">
                        <span className="w-6 h-6 rounded bg-primary-500 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">3</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-semibold text-ink-900">{currentReport.issueStats[2]?.category}</p>
                            <span className="text-sm font-bold text-primary-600">{currentReport.issueStats[2]?.percentage}%</span>
                          </div>
                          <p className="text-xs text-ink-500">{currentReport.issueStats[2]?.count}次 · 持续关注改善趋势</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-static p-5">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-accent-500" />
                  项目分布（按病例数）
                </h3>
                <div className="grid grid-cols-3 gap-5">
                  <div className="col-span-1 h-72 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={currentReport.projectDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percentage }) => `${name} ${percentage}%`}
                          labelLine={{ stroke: '#CBD5E1', strokeWidth: 1 }}
                        >
                          {currentReport.projectDistribution.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number, name: string) => [`${value}例`, name]}
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #E9ECEF',
                            borderRadius: '4px',
                            fontSize: '12px',
                          }}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>
                  <div className="col-span-2 space-y-3">
                    {currentReport.projectDistribution.map((p, idx) => (
                      <div key={p.name} className="flex items-center gap-3 p-2 hover:bg-ink-50 rounded-sm transition-colors">
                        <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></div>
                        <span className="text-sm text-ink-700 w-28 flex-shrink-0">{p.name}</span>
                        <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${p.percentage}%`, backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                          />
                        </div>
                        <span className="text-sm font-medium text-ink-900 w-16 text-right">{p.value}例</span>
                        <span className="text-xs text-ink-500 w-12 text-right">{p.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {reportSection === 'effect' && (
            <div className="space-y-5 animate-slide-up">
              <div className="grid grid-cols-2 gap-5">
                <div className="card-static p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="section-title flex items-center gap-2">
                      <Building className="w-5 h-5 text-primary-600" />
                      Top 5 门店（质控效果）
                    </h3>
                    <span className="text-xs text-ink-400">点击 → 整改跟踪</span>
                  </div>
                  <div className="space-y-3">
                    {currentReport.topStores.map((store, idx) => (
                      <div
                        key={store.id}
                        onClick={() => navigate('/rectification')}
                        className="flex items-center gap-3 p-3 hover:bg-primary-50 rounded-sm transition-colors cursor-pointer border border-transparent hover:border-primary-200"
                      >
                        <div className={classNames(
                          'w-8 h-8 rounded-sm flex items-center justify-center text-sm font-bold flex-shrink-0',
                          getRankBadge(store.rank)
                        )}>
                          {store.rank}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-ink-900 text-sm">{store.name}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1.5">
                              <div className="h-1.5 w-16 bg-ink-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary-500 rounded-full" style={{ width: `${store.score}%` }} />
                              </div>
                              <span className="text-xs font-medium text-ink-600">{store.score.toFixed(1)}分</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right space-y-0.5">
                          <p className="text-xs text-ink-500">{store.caseCount}例 · {formatPercent(store.passRate)}合格</p>
                          <p className="text-[11px] text-success-600 font-medium">整改率 {formatPercent(store.rectificationRate)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card-static p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="section-title flex items-center gap-2">
                      <User className="w-5 h-5 text-accent-500" />
                      Top 5 医生（质控效果）
                    </h3>
                    <span className="text-xs text-ink-400">质量优先</span>
                  </div>
                  <div className="space-y-3">
                    {currentReport.topDoctors.map((doctor, idx) => (
                      <div key={doctor.id} className="flex items-center gap-3 p-3 hover:bg-accent-50 rounded-sm transition-colors border border-transparent hover:border-accent-200">
                        <div className={classNames(
                          'w-8 h-8 rounded-sm flex items-center justify-center text-sm font-bold flex-shrink-0',
                          getRankBadge(doctor.rank)
                        )}>
                          {doctor.rank}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-ink-900 text-sm">{doctor.name}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1.5">
                              <div className="h-1.5 w-16 bg-ink-100 rounded-full overflow-hidden">
                                <div className="h-full bg-accent-400 rounded-full" style={{ width: `${doctor.score}%` }} />
                              </div>
                              <span className="text-xs font-medium text-ink-600">{doctor.score.toFixed(1)}分</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right space-y-0.5">
                          <p className="text-xs text-ink-500">{doctor.caseCount}例 · {formatPercent(doctor.passRate)}合格</p>
                          <p className="text-[11px] text-accent-600 font-medium">整改率 {formatPercent(doctor.rectificationRate)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card-static p-5 bg-gradient-to-r from-primary-50/40 via-white to-accent-50/40 border border-primary-100">
                <h3 className="section-title mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary-600" />
                  {monthLabel} · 整改重点问题改进建议
                  <span className="ml-2 text-xs font-normal text-ink-400">与导出简报一致</span>
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 bg-white rounded-sm border border-ink-100 shadow-sm">
                    <span className="text-2xl font-bold text-primary-600 flex-shrink-0">①</span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 mb-1">「{currentReport.issueStats[0]?.category}」重点攻坚</p>
                      <p className="text-xs text-ink-600 leading-relaxed">
                        占比 {currentReport.issueStats[0]?.percentage}%，建议统一门店拍摄标准，各店指定质控专员每周开展自查
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-white rounded-sm border border-ink-100 shadow-sm">
                    <span className="text-2xl font-bold text-primary-600 flex-shrink-0">②</span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 mb-1">「{currentReport.issueStats[1]?.category}」专项培训</p>
                      <p className="text-xs text-ink-600 leading-relaxed">
                        占比 {currentReport.issueStats[1]?.percentage}%，建议安排{currentReport.topStores[0]?.name}分享拍摄经验
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-white rounded-sm border border-ink-100 shadow-sm">
                    <span className="text-2xl font-bold text-primary-600 flex-shrink-0">③</span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 mb-1">整改及时率提升</p>
                      <p className="text-xs text-ink-600 leading-relaxed">
                        本月整改完成率 {formatPercent((currentReport.completionCount / currentReport.rectificationCount) * 100)}，建议纳入门店绩效挂钩
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-white rounded-sm border border-ink-100 shadow-sm">
                    <span className="text-2xl font-bold text-primary-600 flex-shrink-0">④</span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 mb-1">标杆门店SOP推广</p>
                      <p className="text-xs text-ink-600 leading-relaxed">
                        「{currentReport.topStores[0]?.name}」本月表现最佳，建议提炼管理经验在全部门店推广
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {drillOpen && drillItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" onClick={() => setDrillOpen(false)}>
          <div className="bg-white rounded-md shadow-xl w-[880px] max-h-[90vh] overflow-auto animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-ink-100 flex items-start justify-between sticky top-0 bg-white z-10">
              <div>
                <p className="text-xs text-ink-400 mb-1">
                  {drillItem.type === 'store' ? '门店质控趋势钻取' : '医生质控趋势钻取'} · 近6个月
                </p>
                <h3 className="text-xl font-semibold text-ink-900 font-serif flex items-center gap-3">
                  {drillItem.type === 'store' ? (
                    <Building className="w-5 h-5 text-primary-600" />
                  ) : (
                    <User className="w-5 h-5 text-accent-500" />
                  )}
                  {drillItem.item.name}
                  <span className="text-base font-normal text-primary-600">{drillItem.item.score.toFixed(1)}分</span>
                </h3>
                <div className="flex items-center gap-4 mt-2 text-xs">
                  <span className="text-ink-500">合格率：<span className="text-success-600 font-semibold">{formatPercent(drillItem.item.passRate)}</span></span>
                  <span className="text-ink-500">病例数：<span className="text-ink-900 font-semibold">{drillItem.item.caseCount}</span></span>
                  <span className="text-ink-500">整改率：<span className="text-warning-600 font-semibold">{formatPercent(drillItem.item.rectificationRate)}</span></span>
                </div>
              </div>
              <button
                onClick={() => setDrillOpen(false)}
                className="p-1.5 hover:bg-ink-100 rounded-sm transition-colors"
              >
                <X className="w-5 h-5 text-ink-500" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              <div className="card-static p-5 bg-gradient-to-b from-ink-50/50 to-white">
                <h4 className="text-sm font-semibold text-ink-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary-600" />
                  质控综合趋势（合格率 / 病例数 双轴）
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="drillCase" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3A91A2" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#3A91A2" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                      <XAxis dataKey="monthLabel" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                      <YAxis yAxisId="left" domain={[60, 100]} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #E9ECEF',
                          borderRadius: '4px',
                          fontSize: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                      />
                      <Legend />
                      <Area yAxisId="right" type="monotone" dataKey="caseCount" name="病例数" fill="url(#drillCase)" stroke="#3A91A2" />
                      <Line yAxisId="left" type="monotone" dataKey="passRate" name="合格率(%)" stroke="#0F4C5C" strokeWidth={2.5} dot={{ fill: '#0F4C5C', r: 4 }} />
                      <Line yAxisId="left" type="monotone" dataKey="score" name="质控分" stroke="#D4A574" strokeWidth={2} dot={{ fill: '#D4A574', r: 3 }} strokeDasharray="5 5" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-static p-5">
                <h4 className="text-sm font-semibold text-ink-900 mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-warning-600" />
                  整改量月度变化
                </h4>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBar data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                      <XAxis dataKey="monthLabel" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff',
                          border: '1px solid #E9ECEF',
                          borderRadius: '4px',
                          fontSize: '12px',
                        }}
                        formatter={(v: number) => [`${v}项`, '整改任务']}
                      />
                      <Bar dataKey="rectificationCount" name="整改任务数" fill="#E8923C" radius={[4, 4, 0, 0]} />
                    </RechartsBar>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-static p-5 border-t-4 border-primary-500">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-ink-900 flex items-center gap-2">
                    <FolderKanban className="w-4 h-4 text-primary-600" />
                    月度明细 · 点击月份跳转整改列表
                  </h4>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {trendData.map((point, idx) => (
                    <div
                      key={point.month}
                      onClick={() => handleJumpToRectification(point.month)}
                      className="p-3 border border-ink-100 rounded-sm hover:bg-primary-50 hover:border-primary-300 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-ink-900">{point.monthLabel}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-ink-300 group-hover:text-primary-600 transition-colors" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-ink-400">质控分</p>
                          <p className="text-primary-700 font-semibold text-sm">{point.score.toFixed(1)}</p>
                        </div>
                        <div>
                          <p className="text-ink-400">合格率</p>
                          <p className="text-success-700 font-semibold text-sm">{formatPercent(point.passRate)}</p>
                        </div>
                        <div>
                          <p className="text-ink-400">病例数</p>
                          <p className="text-ink-900 font-semibold text-sm">{point.caseCount}</p>
                        </div>
                        <div>
                          <p className="text-ink-400">整改量</p>
                          <p className="text-warning-700 font-semibold text-sm">{point.rectificationCount}项</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-ink-100 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                onClick={() => setDrillOpen(false)}
                className="btn-outline"
              >
                关闭
              </button>
              <button
                onClick={() => { setDrillOpen(false); navigate('/rectification'); }}
                className="btn-primary flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                查看整改跟踪
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}