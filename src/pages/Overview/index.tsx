import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  MapPin,
  Filter,
  ArrowUpDown,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import StatCard from '@/components/StatCard';
import Progress from '@/components/Progress';
import { useAppStore } from '@/store/useAppStore';
import { formatPercent, getStatusText, classNames } from '@/utils';

const PIE_COLORS = ['#0F4C5C', '#3A91A2', '#D4A574', '#E8923C', '#2D8A53', '#C94A4A'];

export default function Overview() {
  const navigate = useNavigate();
  const { stores, monthlyReport, pendingRectifications, overdueRectifications } = useAppStore();
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'qualityScore' | 'passRate' | 'completionRate'>('qualityScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const regions = [...new Set(stores.map(s => s.region))];
  
  const filteredStores = selectedRegion 
    ? stores.filter(s => s.region === selectedRegion)
    : stores;

  const sortedStores = [...filteredStores].sort((a, b) => {
    const diff = a[sortField] - b[sortField];
    return sortOrder === 'desc' ? -diff : diff;
  });

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const totalCases = stores.reduce((sum, s) => sum + s.caseCount, 0);
  const avgPassRate = stores.reduce((sum, s) => sum + s.passRate, 0) / stores.length;
  const avgCompletionRate = stores.reduce((sum, s) => sum + s.completionRate, 0) / stores.length;

  const trendData = monthlyReport.trendData;
  const projectData = monthlyReport.projectDistribution;

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 80) return 'primary';
    if (score >= 70) return 'warning';
    return 'danger';
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">门店总览</h1>
          <p className="text-sm text-ink-500 mt-1">全部门店影像质控数据概览</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-ink-500">
            数据更新时间：2026-06-22 10:30
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <StatCard
          title="在途整改任务"
          value={pendingRectifications}
          unit="项"
          trend="down"
          trendValue={3.2}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="warning"
          subtitle="待处理 + 整改中"
        />
        <StatCard
          title="本月质检合格率"
          value={formatPercent(avgPassRate, 1)}
          trend="up"
          trendValue={2.5}
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="success"
          subtitle="全部门店平均"
        />
        <StatCard
          title="影像采集完成率"
          value={formatPercent(avgCompletionRate, 1)}
          trend="up"
          trendValue={1.8}
          icon={<ClipboardCheck className="w-5 h-5" />}
          color="primary"
          subtitle="按标准模板完成度"
        />
        <StatCard
          title="超时未处理"
          value={overdueRectifications}
          unit="项"
          trend="down"
          trendValue={5.1}
          icon={<Clock className="w-5 h-5" />}
          color="danger"
          subtitle="超过整改时限"
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 card-static p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">近30天质控趋势</h3>
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-primary-600"></span>
                合格率
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-accent-400"></span>
                病例数
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPass" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F4C5C" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0F4C5C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={{ stroke: '#E9ECEF' }} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} domain={[70, 100]} />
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
                <Area yAxisId="left" type="monotone" dataKey="passRate" stroke="#0F4C5C" strokeWidth={2} fill="url(#colorPass)" name="合格率(%)" />
                <Line yAxisId="right" type="monotone" dataKey="caseCount" stroke="#D4A574" strokeWidth={2} dot={false} name="病例数" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-static p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">项目分布</h3>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {projectData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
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
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {projectData.slice(0, 4).map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: PIE_COLORS[idx] }}></span>
                <span className="text-ink-600 flex-1 truncate">{item.name}</span>
                <span className="text-ink-900 font-medium">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-static p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">门店质控排行</h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-ink-400" />
              <select
                value={selectedRegion || ''}
                onChange={(e) => setSelectedRegion(e.target.value || null)}
                className="text-sm border border-ink-200 rounded-sm px-3 py-1.5 focus:outline-none focus:border-primary-400 bg-white"
              >
                <option value="">全部区域</option>
                {regions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <span className="text-sm text-ink-500">共 {sortedStores.length} 家门店</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-100">
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">排名</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">门店</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">区域</th>
                <th 
                  className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4 cursor-pointer hover:text-primary-600"
                  onClick={() => handleSort('qualityScore')}
                >
                  <div className="flex items-center gap-1">
                    质控评分
                    <ArrowUpDown className={classNames(
                      'w-3 h-3',
                      sortField === 'qualityScore' && 'text-primary-600'
                    )} />
                  </div>
                </th>
                <th 
                  className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4 cursor-pointer hover:text-primary-600"
                  onClick={() => handleSort('completionRate')}
                >
                  <div className="flex items-center gap-1">
                    完成率
                    <ArrowUpDown className={classNames(
                      'w-3 h-3',
                      sortField === 'completionRate' && 'text-primary-600'
                    )} />
                  </div>
                </th>
                <th 
                  className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4 cursor-pointer hover:text-primary-600"
                  onClick={() => handleSort('passRate')}
                >
                  <div className="flex items-center gap-1">
                    合格率
                    <ArrowUpDown className={classNames(
                      'w-3 h-3',
                      sortField === 'passRate' && 'text-primary-600'
                    )} />
                  </div>
                </th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">病例数</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">整改中</th>
                <th className="text-right text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {sortedStores.map((store, index) => (
                <tr key={store.id} className="hover:bg-ink-50 transition-colors">
                  <td className="py-4 px-4">
                    <span className={classNames(
                      'inline-flex items-center justify-center w-7 h-7 rounded-sm text-sm font-semibold',
                      index === 0 && 'bg-accent-100 text-accent-600',
                      index === 1 && 'bg-ink-200 text-ink-700',
                      index === 2 && 'bg-warning-100 text-warning-600',
                      index > 2 && 'bg-ink-100 text-ink-500',
                    )}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-ink-900">{store.name}</div>
                    <div className="text-xs text-ink-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {store.manager}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="tag tag-info">{store.region}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <span className={classNames(
                        'text-lg font-semibold font-serif',
                        store.qualityScore >= 90 && 'text-success-600',
                        store.qualityScore >= 80 && store.qualityScore < 90 && 'text-primary-600',
                        store.qualityScore >= 70 && store.qualityScore < 80 && 'text-warning-600',
                        store.qualityScore < 70 && 'text-danger-600',
                      )}>
                        {store.qualityScore.toFixed(1)}
                      </span>
                      <div className="w-20">
                        <Progress value={store.qualityScore} color={getScoreColor(store.qualityScore) as 'primary'} size="sm" />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm font-medium text-ink-700">{formatPercent(store.completionRate)}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm font-medium text-ink-700">{formatPercent(store.passRate)}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-ink-700">{store.caseCount}</span>
                  </td>
                  <td className="py-4 px-4">
                    {store.rectificationCount > 0 ? (
                      <span className="tag tag-warning">{store.rectificationCount} 项</span>
                    ) : (
                      <span className="tag tag-success">无</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => navigate('/inspection')}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium inline-flex items-center gap-0.5"
                    >
                      查看详情
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
