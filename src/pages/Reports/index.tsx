import { useState } from 'react';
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
  Building,
  User,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPie, Pie, Cell, Legend } from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { classNames, formatPercent } from '@/utils';

const CHART_COLORS = ['#0F4C5C', '#3A91A2', '#D4A574', '#E8923C', '#2D8A53', '#C94A4A', '#6B7280', '#ADB5BD'];

export default function Reports() {
  const {
    storeRankings,
    doctorRankings,
    monthlyReport,
    generateReportFile,
    setCurrentMonth,
    getReportByMonth,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<'ranking' | 'report'>('ranking');
  const [rankType, setRankType] = useState<'store' | 'doctor'>('store');
  const [selectedMonth, setSelectedMonth] = useState('2026-06');

  const rankings = rankType === 'store' ? storeRankings : doctorRankings;
  const currentReport = getReportByMonth(selectedMonth);
  const monthLabel = (() => {
    const [y, m] = selectedMonth.split('-');
    return `${y}年${parseInt(m)}月`;
  })();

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
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">排行报表</h1>
          <p className="text-sm text-ink-500 mt-1">质控评分排行与月度简报</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="appearance-none pl-3 pr-9 py-2 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400 bg-white cursor-pointer"
            >
              <option value="2026-06">2026年6月</option>
              <option value="2026-05">2026年5月</option>
              <option value="2026-04">2026年4月</option>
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
          onClick={() => setActiveTab('report')}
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
                    className={classNames(
                      'flex items-center gap-3 p-3 rounded-sm transition-colors',
                      idx < 3 ? 'bg-gradient-to-r from-primary-50/50 to-transparent' : 'hover:bg-ink-50'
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
                  <BarChart data={rankings.slice(0, 8)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="card-static p-5">
                <h4 className="font-medium text-ink-900 mb-3">合格率排名</h4>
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
                <h4 className="font-medium text-ink-900 mb-3">整改率排名</h4>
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
              <p className="text-xs text-primary-600 font-medium tracking-wider mb-1">月度质控简报</p>
              <h2 className="text-2xl font-bold text-ink-900 font-serif flex items-center gap-3">
                {monthLabel}
                <span className="text-sm font-normal text-ink-500">数据已随月份切换</span>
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

          <div className="grid grid-cols-4 gap-5">
            <div className="stat-card">
              <p className="text-sm text-ink-600 mb-2">总病例数</p>
              <p className="text-3xl font-semibold text-ink-900 font-serif">{currentReport.totalCases.toLocaleString()}</p>
              <p className="text-xs text-success-600 mt-2">↑ 12.5% 较上月</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-ink-600 mb-2">总照片数</p>
              <p className="text-3xl font-semibold text-ink-900 font-serif">{currentReport.totalPhotos.toLocaleString()}</p>
              <p className="text-xs text-success-600 mt-2">↑ 8.3% 较上月</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-ink-600 mb-2">整体合格率</p>
              <p className="text-3xl font-semibold text-primary-600 font-serif">{formatPercent(currentReport.overallPassRate)}</p>
              <p className="text-xs text-success-600 mt-2">↑ 2.1% 较上月</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-ink-600 mb-2">整改完成率</p>
              <p className="text-3xl font-semibold text-success-600 font-serif">
                {formatPercent((currentReport.completionCount / currentReport.rectificationCount) * 100)}
              </p>
              <p className="text-xs text-success-600 mt-2">↑ 5.4% 较上月</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-5">
            <div className="col-span-2 card-static p-5">
              <h3 className="section-title mb-4">月度质控趋势</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={currentReport.trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorReport" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F4C5C" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#0F4C5C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                    <YAxis domain={[70, 100]} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #E9ECEF',
                        borderRadius: '4px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        fontSize: '12px',
                      }}
                    />
                    <Line type="monotone" dataKey="passRate" stroke="#0F4C5C" strokeWidth={2} dot={false} name="合格率(%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-static p-5">
              <h3 className="section-title mb-4">项目分布</h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={currentReport.projectDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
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
            </div>
          </div>

          <div className="card-static p-5">
            <h3 className="section-title mb-4">问题分类统计</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                {currentReport.issueStats.map((item, idx) => (
                  <div key={item.category} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></div>
                    <span className="text-sm text-ink-700 w-28 flex-shrink-0">{item.category}</span>
                    <div className="flex-1 h-2 bg-ink-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ 
                          width: `${item.percentage * 3}%`,
                          backgroundColor: CHART_COLORS[idx % CHART_COLORS.length]
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-ink-900 w-12 text-right">{item.count}次</span>
                    <span className="text-xs text-ink-500 w-12 text-right">{item.percentage}%</span>
                  </div>
                ))}
              </div>
              
              <div className="bg-ink-50 rounded-sm p-4">
                <h4 className="font-medium text-ink-900 mb-3">本月重点问题</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 p-2 bg-warning-50 rounded-sm">
                    <span className="text-warning-600 font-bold text-sm">1.</span>
                    <div>
                      <p className="text-sm font-medium text-ink-900">背景不统一问题突出</p>
                      <p className="text-xs text-ink-500">占比28%，建议统一门店拍摄背景布</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 bg-warning-50 rounded-sm">
                    <span className="text-warning-600 font-bold text-sm">2.</span>
                    <div>
                      <p className="text-sm font-medium text-ink-900">角度偏差问题较多</p>
                      <p className="text-xs text-ink-500">占比21%，建议加强拍摄培训</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 bg-primary-50 rounded-sm">
                    <span className="text-primary-600 font-bold text-sm">3.</span>
                    <div>
                      <p className="text-sm font-medium text-ink-900">整改及时率提升明显</p>
                      <p className="text-xs text-ink-500">较上月提升5.4%，继续保持</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="card-static p-5">
              <h3 className="section-title mb-4">Top 5 门店</h3>
              <div className="space-y-3">
                {currentReport.topStores.map((store, idx) => (
                  <div key={store.id} className="flex items-center gap-3 p-2 hover:bg-ink-50 rounded-sm transition-colors">
                    <div className={classNames(
                      'w-7 h-7 rounded-sm flex items-center justify-center text-sm font-bold',
                      getRankBadge(store.rank)
                    )}>
                      {store.rank}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-ink-900 text-sm">{store.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="h-1.5 w-24 bg-ink-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${store.score}%` }} />
                        </div>
                        <span className="text-xs text-ink-500">{store.score.toFixed(1)}分</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-ink-900">{store.caseCount}例</p>
                      <p className="text-xs text-success-600">{formatPercent(store.passRate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-static p-5">
              <h3 className="section-title mb-4">Top 5 医生</h3>
              <div className="space-y-3">
                {currentReport.topDoctors.map((doctor, idx) => (
                  <div key={doctor.id} className="flex items-center gap-3 p-2 hover:bg-ink-50 rounded-sm transition-colors">
                    <div className={classNames(
                      'w-7 h-7 rounded-sm flex items-center justify-center text-sm font-bold',
                      getRankBadge(doctor.rank)
                    )}>
                      {doctor.rank}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-ink-900 text-sm">{doctor.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="h-1.5 w-24 bg-ink-100 rounded-full overflow-hidden">
                          <div className="h-full bg-accent-400 rounded-full" style={{ width: `${doctor.score}%` }} />
                        </div>
                        <span className="text-xs text-ink-500">{doctor.score.toFixed(1)}分</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-ink-900">{doctor.caseCount}例</p>
                      <p className="text-xs text-success-600">{formatPercent(doctor.passRate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
