import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  Filter,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  User,
  MapPin,
  Calendar,
  ArrowLeft,
  Send,
  Check,
  X,
  MessageSquare,
  Image as ImageIcon,
  ArrowRight,
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Shield,
  List,
  BarChart3,
  SlidersHorizontal,
  X as CloseIcon,
  Store,
  ClipboardList,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStatusText, getPriorityText, classNames, getDaysRemaining, formatDate } from '@/utils';
import type { Rectification, Photo, AuditRecord } from '@/types';
import { QUALITY_ISSUES } from '@/types';

const statusTabs = [
  { key: 'all', label: '全部', icon: Filter },
  { key: 'pending', label: '待处理', icon: AlertTriangle },
  { key: 'processing', label: '整改中', icon: Clock },
  { key: 'submitted', label: '待审核', icon: Send },
  { key: 'completed', label: '已完成', icon: CheckCircle },
  { key: 'overdue', label: '已超时', icon: XCircle },
];

const issueLabel = (issueId: string): string => {
  if (!issueId) return issueId;
  const found = QUALITY_ISSUES.find(i => i.id === issueId);
  if (found) return found.label;
  const foundByLabel = QUALITY_ISSUES.find(i => i.label === issueId);
  return foundByLabel?.label || issueId;
};

export default function Rectification() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  if (id) {
    return <RectificationDetail />;
  }
  
  return <RectificationMain />;
}

function RectificationMain() {
  const [viewMode, setViewMode] = useState<'tasks' | 'audit'>('tasks');
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">整改跟踪</h1>
          <p className="text-sm text-ink-500 mt-1">整改任务下发、跟踪与审核记录复盘</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-ink-50 rounded-sm p-1">
            <button
              onClick={() => setViewMode('tasks')}
              className={classNames(
                'px-4 py-2 text-sm rounded-sm transition-colors flex items-center gap-2',
                viewMode === 'tasks'
                  ? 'bg-white text-primary-600 shadow-sm font-medium'
                  : 'text-ink-500 hover:text-ink-700'
              )}
            >
              <List className="w-4 h-4" />
              任务列表
            </button>
            <button
              onClick={() => setViewMode('audit')}
              className={classNames(
                'px-4 py-2 text-sm rounded-sm transition-colors flex items-center gap-2',
                viewMode === 'audit'
                  ? 'bg-white text-primary-600 shadow-sm font-medium'
                  : 'text-ink-500 hover:text-ink-700'
              )}
            >
              <BarChart3 className="w-4 h-4" />
              审核记录
            </button>
          </div>
          <button className="btn-primary flex items-center gap-2 ml-2">
            <Send className="w-4 h-4" />
            批量下发
          </button>
        </div>
      </div>
      {viewMode === 'tasks' ? <RectificationList /> : <AuditRecordsView />}
    </div>
  );
}

function RectificationList() {
  const navigate = useNavigate();
  const { rectifications, stores } = useAppStore();
  const [activeTab, setActiveTab] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');

  const filteredRectifications = rectifications.filter(r => {
    if (activeTab !== 'all' && r.status !== activeTab) return false;
    if (searchText && !r.patientName.includes(searchText) && !r.projectName.includes(searchText)) return false;
    if (selectedStore && r.storeId !== selectedStore) return false;
    if (selectedPriority && r.priority !== selectedPriority) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'tag-warning',
      processing: 'tag-info',
      submitted: 'tag-default',
      completed: 'tag-success',
      overdue: 'tag-danger',
    };
    return colors[status] || 'tag-default';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: 'bg-danger-500',
      medium: 'bg-warning-500',
      low: 'bg-ink-400',
    };
    return colors[priority] || 'bg-ink-400';
  };

  const statusCounts = {
    all: rectifications.length,
    pending: rectifications.filter(r => r.status === 'pending').length,
    processing: rectifications.filter(r => r.status === 'processing').length,
    submitted: rectifications.filter(r => r.status === 'submitted').length,
    completed: rectifications.filter(r => r.status === 'completed').length,
    overdue: rectifications.filter(r => r.status === 'overdue').length,
  };

  return (
    <>
      <div className="grid grid-cols-6 gap-4">
        {statusTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          const count = statusCounts[tab.key as keyof typeof statusCounts];
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={classNames(
                'p-4 rounded-sm text-left transition-all border',
                isActive
                  ? 'bg-primary-50 border-primary-300'
                  : 'bg-white border-ink-100 hover:border-primary-200 hover:bg-primary-50/30'
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className={classNames(
                  'w-4 h-4',
                  isActive ? 'text-primary-600' : 'text-ink-400'
                )} />
                <span className={classNames(
                  'text-sm font-medium',
                  isActive ? 'text-primary-600' : 'text-ink-600'
                )}>
                  {tab.label}
                </span>
              </div>
              <div className={classNames(
                'text-2xl font-semibold font-serif',
                isActive ? 'text-primary-700' : 'text-ink-900'
              )}>
                {count}
              </div>
            </button>
          );
        })}
      </div>

      <div className="card-static p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder="搜索患者、项目..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-56 pl-9 pr-4 py-2 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400"
              />
            </div>
            
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="text-sm border border-ink-200 rounded-sm px-3 py-2 focus:outline-none focus:border-primary-400 bg-white"
            >
              <option value="">全部门店</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="text-sm border border-ink-200 rounded-sm px-3 py-2 focus:outline-none focus:border-primary-400 bg-white"
            >
              <option value="">全部优先级</option>
              <option value="high">高优先级</option>
              <option value="medium">中优先级</option>
              <option value="low">低优先级</option>
            </select>
          </div>
          
          <span className="text-sm text-ink-500">共 {filteredRectifications.length} 条记录</span>
        </div>
      </div>

      <div className="card-static overflow-hidden">
        <div className="divide-y divide-ink-50">
          {filteredRectifications.map(rect => {
            const daysRemaining = getDaysRemaining(rect.deadline);
            return (
              <div
                key={rect.id}
                className="p-4 hover:bg-ink-50 transition-colors cursor-pointer group"
                onClick={() => navigate(`/rectification/${rect.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-ink-100 flex items-center justify-center relative">
                      <User className="w-6 h-6 text-ink-400" />
                      <div className={classNames(
                        'absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white',
                        getPriorityColor(rect.priority)
                      )}></div>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-medium text-ink-900">{rect.projectName}</h4>
                      <span className={classNames('tag', getStatusColor(rect.status))}>
                        {getStatusText(rect.status)}
                      </span>
                      <span className="tag tag-default">{getPriorityText(rect.priority)}</span>
                      {rect.rejectCount && rect.rejectCount > 0 && (
                        <span className="tag tag-danger">已驳回{rect.rejectCount}次</span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 text-sm text-ink-500">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        {rect.patientName}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {rect.storeName}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" />
                        处理人：{rect.handlerName}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        截止：{formatDate(rect.deadline, 'MM-DD HH:mm')}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1">
                        {rect.issues.slice(0, 3).map((issue, idx) => (
                          <span key={idx} className="text-xs bg-ink-100 text-ink-600 px-2 py-0.5 rounded-sm">
                            {issueLabel(issue)}
                          </span>
                        ))}
                        {rect.issues.length > 3 && (
                          <span className="text-xs text-ink-400">+{rect.issues.length - 3}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 text-right">
                    {rect.status !== 'completed' && (
                      <div className={classNames(
                        'text-sm font-medium',
                        daysRemaining < 0 ? 'text-danger-600' : daysRemaining <= 1 ? 'text-warning-600' : 'text-ink-600'
                      )}>
                        {daysRemaining < 0 
                          ? `已超时 ${Math.abs(daysRemaining)} 天`
                          : daysRemaining === 0
                          ? '今日截止'
                          : `剩余 ${daysRemaining} 天`
                        }
                      </div>
                    )}
                    <ChevronRight className="w-5 h-5 text-ink-300 group-hover:text-primary-500 mt-2 ml-auto transition-colors" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function AuditRecordsView() {
  const navigate = useNavigate();
  const { rectifications, stores, getAuditRecords } = useAppStore();
  const auditRecords = getAuditRecords();
  
  const [storeFilter, setStoreFilter] = useState('');
  const [handlerFilter, setHandlerFilter] = useState('');
  const [rejectFilter, setRejectFilter] = useState<string>('');
  const [resultFilter, setResultFilter] = useState<string>('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const [searchText, setSearchText] = useState('');

  const handlerList = useMemo(() => {
    const list = [...new Set(auditRecords.map(r => r.handlerName))];
    return list.sort();
  }, [auditRecords]);

  const filteredRecords = useMemo(() => {
    return auditRecords.filter(r => {
      if (storeFilter && r.storeId !== storeFilter && !r.storeName.includes(storeFilter.slice(0, 4))) return false;
      if (handlerFilter && r.handlerName !== handlerFilter) return false;
      if (rejectFilter !== '') {
        const rf = parseInt(rejectFilter);
        if (rf === 0 && r.rejectCount !== 0) return false;
        if (rf === 1 && r.rejectCount < 1) return false;
        if (rf === 2 && (r.rejectCount < 2 || r.rejectCount > 2)) return false;
        if (rf === 3 && r.rejectCount < 3) return false;
      }
      if (resultFilter && r.result !== resultFilter) return false;
      if (searchText) {
        const q = searchText.toLowerCase();
        const hits = r.patientName.includes(searchText) || r.projectName.includes(searchText) ||
          r.issueSummary.join(',').toLowerCase().includes(q) ||
          (r.rejectReason && r.rejectReason.toLowerCase().includes(q));
        if (!hits) return false;
      }
      return true;
    });
  }, [auditRecords, storeFilter, handlerFilter, rejectFilter, resultFilter, searchText]);

  const stats = useMemo(() => ({
    total: auditRecords.length,
    pass: auditRecords.filter(r => r.result === 'pass').length,
    reject: auditRecords.filter(r => r.result === 'reject').length,
    pending: auditRecords.filter(r => r.result === 'pending').length,
    avgRejects: auditRecords.length > 0
      ? (auditRecords.reduce((s, r) => s + r.rejectCount, 0) / auditRecords.length).toFixed(2)
      : '0',
  }), [auditRecords]);

  const openDetail = (rec: AuditRecord) => {
    setSelectedRecord(rec);
    setDetailOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-5 gap-4">
        <div className="card-static p-4 border-l-4 border-primary-500">
          <p className="text-xs text-ink-500 mb-1">总审核记录</p>
          <p className="text-2xl font-semibold text-ink-900 font-serif">{stats.total}</p>
        </div>
        <div className="card-static p-4 border-l-4 border-success-500">
          <p className="text-xs text-ink-500 mb-1">审核通过</p>
          <p className="text-2xl font-semibold text-success-600 font-serif">{stats.pass}</p>
          <p className="text-xs text-ink-400 mt-1">{auditRecords.length > 0 ? ((stats.pass / auditRecords.length) * 100).toFixed(1) : 0}% 通过率</p>
        </div>
        <div className="card-static p-4 border-l-4 border-danger-500">
          <p className="text-xs text-ink-500 mb-1">被驳回</p>
          <p className="text-2xl font-semibold text-danger-600 font-serif">{stats.reject}</p>
          <p className="text-xs text-ink-400 mt-1">{auditRecords.length > 0 ? ((stats.reject / auditRecords.length) * 100).toFixed(1) : 0}% 返工率</p>
        </div>
        <div className="card-static p-4 border-l-4 border-warning-500">
          <p className="text-xs text-ink-500 mb-1">待审核</p>
          <p className="text-2xl font-semibold text-warning-600 font-serif">{stats.pending}</p>
        </div>
        <div className="card-static p-4 border-l-4 border-accent-500">
          <p className="text-xs text-ink-500 mb-1">平均驳回次数</p>
          <p className="text-2xl font-semibold text-accent-600 font-serif">{stats.avgRejects} 次</p>
        </div>
      </div>

      <div className="card-static p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium text-ink-700">筛选条件：</span>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              placeholder="搜索患者/项目/原因..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-56 pl-8 pr-3 py-1.5 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400"
            />
          </div>
          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="text-sm border border-ink-200 rounded-sm px-3 py-1.5 focus:outline-none focus:border-primary-400 bg-white min-w-[140px]"
          >
            <option value="">全部门店</option>
            {stores.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select
            value={handlerFilter}
            onChange={(e) => setHandlerFilter(e.target.value)}
            className="text-sm border border-ink-200 rounded-sm px-3 py-1.5 focus:outline-none focus:border-primary-400 bg-white min-w-[140px]"
          >
            <option value="">全部处理人</option>
            {handlerList.map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
          <select
            value={rejectFilter}
            onChange={(e) => setRejectFilter(e.target.value)}
            className="text-sm border border-ink-200 rounded-sm px-3 py-1.5 focus:outline-none focus:border-primary-400 bg-white min-w-[130px]"
          >
            <option value="">驳回次数不限</option>
            <option value="0">从未驳回</option>
            <option value="1">≥1次</option>
            <option value="2">≥2次</option>
            <option value="3">≥3次（高返工）</option>
          </select>
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="text-sm border border-ink-200 rounded-sm px-3 py-1.5 focus:outline-none focus:border-primary-400 bg-white min-w-[120px]"
          >
            <option value="">全部状态</option>
            <option value="pass">审核通过</option>
            <option value="reject">被驳回</option>
            <option value="pending">待审核</option>
          </select>
          <span className="text-xs text-ink-400 ml-auto">筛选结果：<span className="font-semibold text-ink-700">{filteredRecords.length}</span>条</span>
        </div>
      </div>

      <div className="card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ink-50 text-left text-ink-600 text-xs uppercase">
                <th className="px-4 py-3 font-medium">门店</th>
                <th className="px-4 py-3 font-medium">处理人</th>
                <th className="px-4 py-3 font-medium">项目/患者</th>
                <th className="px-4 py-3 font-medium">问题摘要</th>
                <th className="px-4 py-3 font-medium">提交时间</th>
                <th className="px-4 py-3 font-medium">审核结果</th>
                <th className="px-4 py-3 font-medium">驳回次数</th>
                <th className="px-4 py-3 font-medium">驳回原因</th>
                <th className="px-4 py-3 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {filteredRecords.map(rec => (
                <tr
                  key={rec.id}
                  className="hover:bg-primary-50/30 transition-colors cursor-pointer"
                  onClick={() => openDetail(rec)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Store className="w-3.5 h-3.5 text-primary-500" />
                      <span className="font-medium text-ink-900">{rec.storeName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-ink-400" />
                      <span className="text-ink-700">{rec.handlerName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-900">{rec.projectName}</p>
                    <p className="text-xs text-ink-400">{rec.patientName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {rec.issueSummary.slice(0, 2).map((is, i) => (
                        <span key={i} className="text-[10px] bg-danger-100 text-danger-700 px-1.5 py-0.5 rounded">
                          {issueLabel(is)}
                        </span>
                      ))}
                      {rec.issueSummary.length > 2 && (
                        <span className="text-[10px] text-ink-400">+{rec.issueSummary.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-600 text-xs whitespace-nowrap">
                    {formatDate(rec.submitTime, 'MM-DD HH:mm')}
                  </td>
                  <td className="px-4 py-3">
                    {rec.result === 'pass' && <span className="tag tag-success flex items-center gap-1 w-fit"><Check className="w-3 h-3" />通过</span>}
                    {rec.result === 'reject' && <span className="tag tag-danger flex items-center gap-1 w-fit"><X className="w-3 h-3" />驳回</span>}
                    {rec.result === 'pending' && <span className="tag tag-default flex items-center gap-1 w-fit"><Clock className="w-3 h-3" />待审核</span>}
                  </td>
                  <td className="px-4 py-3">
                    {rec.rejectCount === 0 ? (
                      <span className="text-xs text-success-600 font-medium">0 次</span>
                    ) : rec.rejectCount >= 3 ? (
                      <span className="text-xs text-danger-600 font-bold bg-danger-50 px-2 py-0.5 rounded">{rec.rejectCount} 次 ⚠</span>
                    ) : (
                      <span className="text-xs text-warning-600 font-bold">{rec.rejectCount} 次</span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-[200px]">
                    {rec.rejectReason ? (
                      <p className="text-xs text-danger-600 truncate">{rec.rejectReason}</p>
                    ) : (
                      <span className="text-xs text-ink-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => { e.stopPropagation(); openDetail(rec); }}
                      className="btn-link text-primary-600 flex items-center gap-1 justify-end ml-auto"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      详情
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/rectification/${rec.rectId}`); }}
                      className="btn-link text-ink-600 flex items-center gap-1 justify-end ml-auto mt-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      原任务
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-ink-400">
                    暂无符合条件的审核记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detailOpen && selectedRecord && (
        <AuditRecordDetailModal
          record={selectedRecord}
          onClose={() => setDetailOpen(false)}
          onJumpTask={() => { setDetailOpen(false); navigate(`/rectification/${selectedRecord.rectId}`); }}
        />
      )}
    </>
  );
}

function AuditRecordDetailModal({ record, onClose, onJumpTask }: {
  record: AuditRecord;
  onClose: () => void;
  onJumpTask: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
      <div
        className="bg-white rounded-md shadow-xl w-[960px] max-h-[90vh] overflow-auto animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-ink-100 flex items-start justify-between sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs text-ink-400 mb-1">审核复盘详情 · 任务编号 {record.rectId}</p>
            <h3 className="text-lg font-semibold text-ink-900 font-serif flex items-center gap-3">
              <ClipboardList className="w-5 h-5 text-primary-600" />
              {record.projectName} · {record.patientName}
            </h3>
            <div className="flex items-center gap-4 mt-2 text-xs">
              <span className="text-ink-500 flex items-center gap-1"><Store className="w-3 h-3" />{record.storeName}</span>
              <span className="text-ink-500 flex items-center gap-1"><User className="w-3 h-3" />处理人：{record.handlerName}</span>
              <span className="text-ink-500 flex items-center gap-1"><User className="w-3 h-3" />审核人：{record.auditorName}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-ink-100 rounded-sm transition-colors"
          >
            <CloseIcon className="w-5 h-5 text-ink-500" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="card-static p-4">
              <p className="text-xs text-ink-500 mb-1">提交时间</p>
              <p className="text-sm font-semibold text-ink-900">{formatDate(record.submitTime, 'YYYY-MM-DD HH:mm')}</p>
            </div>
            <div className="card-static p-4">
              <p className="text-xs text-ink-500 mb-1">审核时间</p>
              <p className="text-sm font-semibold text-ink-900">
                {record.auditTime ? formatDate(record.auditTime, 'YYYY-MM-DD HH:mm') : '—'}
              </p>
            </div>
            <div className="card-static p-4">
              <p className="text-xs text-ink-500 mb-1">审核结论</p>
              {record.result === 'pass' && (
                <p className="text-sm font-semibold text-success-600 flex items-center gap-1"><ThumbsUp className="w-4 h-4" />审核通过</p>
              )}
              {record.result === 'reject' && (
                <p className="text-sm font-semibold text-danger-600 flex items-center gap-1"><ThumbsDown className="w-4 h-4" />审核驳回</p>
              )}
              {record.result === 'pending' && (
                <p className="text-sm font-semibold text-warning-600 flex items-center gap-1"><Clock className="w-4 h-4" />待审核</p>
              )}
            </div>
            <div className={classNames(
              'card-static p-4',
              record.rejectCount >= 3 && 'border-l-4 border-danger-500'
            )}>
              <p className="text-xs text-ink-500 mb-1">驳回次数</p>
              <p className="text-sm font-semibold text-ink-900 flex items-center gap-2">
                <RotateCcw className={classNames('w-4 h-4', record.rejectCount > 0 ? 'text-danger-500' : 'text-ink-300')} />
                {record.rejectCount} 次
                {record.rejectCount >= 3 && <span className="tag tag-danger text-[10px]">高返工</span>}
              </p>
            </div>
          </div>

          {record.rejectReason && (
            <div className="card-static p-4 border-l-4 border-danger-500 bg-danger-50/20">
              <h4 className="text-sm font-semibold text-danger-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                驳回原因
              </h4>
              <p className="text-sm text-ink-700 bg-white p-3 rounded-sm border border-danger-100">
                {record.rejectReason}
              </p>
            </div>
          )}

          <div className="card-static p-4">
            <h4 className="text-sm font-semibold text-ink-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-danger-600" />
              问题摘要（共 {record.issueSummary.length} 项）
            </h4>
            <div className="flex flex-wrap gap-2">
              {record.issueSummary.map((iss, i) => (
                <span key={i} className="tag tag-danger text-xs">
                  {i + 1}. {issueLabel(iss)}
                </span>
              ))}
            </div>
          </div>

          <div className="card-static p-4">
            <h4 className="text-sm font-semibold text-ink-900 mb-4 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary-600" />
              提交照片对比（共 {record.photos.length} 组）
            </h4>
            <div className="space-y-4">
              {record.photos.map((ph, idx) => (
                <div key={ph.id} className={classNames(
                  'border rounded-sm overflow-hidden',
                  ph.status === 'rejected' && 'border-danger-300 bg-danger-50/20',
                  ph.status === 'approved' && 'border-success-300 bg-success-50/20',
                  ph.status === 'submitted' && 'border-primary-200',
                  ph.status === 'pending' && 'border-ink-200',
                )}>
                  <div className="bg-ink-50 px-4 py-2 border-b border-ink-100 flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-medium text-ink-700">
                        第 {idx + 1} 组：{ph.angle} · {ph.node}
                      </span>
                      {ph.status === 'approved' && <span className="tag tag-success text-xs">审核通过</span>}
                      {ph.status === 'rejected' && <span className="tag tag-danger text-xs">已驳回</span>}
                      {ph.status === 'submitted' && <span className="tag tag-info text-xs">待审核</span>}
                      {ph.status === 'pending' && !ph.afterUrl && <span className="tag tag-warning text-xs">未上传</span>}
                      {ph.status === 'pending' && ph.afterUrl && <span className="tag tag-default text-xs">已上传</span>}
                    </div>
                    {ph.rejectReason && (
                      <span className="text-xs text-danger-600 bg-danger-50 px-2 py-1 rounded-sm">
                        原因：{ph.rejectReason}
                      </span>
                    )}
                  </div>
                  <div className="flex">
                    <div className="flex-1 p-3 border-r border-ink-100">
                      <p className="text-xs text-ink-400 mb-2 font-medium">整改前（问题照片）</p>
                      <div className="aspect-video bg-ink-100 rounded-sm overflow-hidden">
                        <img src={ph.beforeUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="w-10 flex items-center justify-center bg-ink-50">
                      <ArrowRight className="w-5 h-5 text-ink-300" />
                    </div>
                    <div className="flex-1 p-3">
                      <p className="text-xs text-ink-400 mb-2 font-medium">整改后（提交版本）</p>
                      {ph.afterUrl ? (
                        <div className="aspect-video bg-ink-100 rounded-sm overflow-hidden">
                          <img src={ph.afterUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="aspect-video bg-ink-50 rounded-sm border border-dashed border-ink-200 flex items-center justify-center text-ink-300 text-xs">
                          未提交
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-ink-100 flex justify-between items-center sticky bottom-0 bg-white">
          {record.rejectCount >= 2 && (
            <div className="flex items-center gap-2 text-xs text-danger-600 bg-danger-50 px-3 py-1.5 rounded-sm border border-danger-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              该门店处理人累计返工次数偏高，建议进行针对性培训
            </div>
          )}
          <div className="flex gap-3 ml-auto">
            <button onClick={onClose} className="btn-outline">
              关闭
            </button>
            <button onClick={onJumpTask} className="btn-primary flex items-center gap-2">
              <Eye className="w-4 h-4" />
              打开整改详情
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RectificationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    rectifications,
    approveRectification,
    rejectRectification,
    submitRectificationPhotos,
    uploadRectificationPhoto,
  } = useAppStore();
  const [auditRemark, setAuditRemark] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  
  const rect = rectifications.find(r => r.id === id);

  if (!rect) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertTriangle className="w-12 h-12 text-ink-300 mb-4" />
        <p className="text-ink-500">整改任务不存在</p>
        <button
          onClick={() => navigate('/rectification')}
          className="btn-outline mt-4"
        >
          返回列表
        </button>
      </div>
    );
  }

  const daysRemaining = getDaysRemaining(rect.deadline);
  const isStorePhase = rect.status === 'pending' || rect.status === 'processing';
  const allPhotosUploaded = rect.photos.every(p => p.after);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'tag-warning',
      processing: 'tag-info',
      submitted: 'tag-default',
      completed: 'tag-success',
      overdue: 'tag-danger',
    };
    return colors[status] || 'tag-default';
  };

  const handleApprove = () => {
    approveRectification(rect.id);
  };

  const handleRejectClick = () => {
    setRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    rejectRectification(rect.id, rejectReason || undefined);
    setRejectModalOpen(false);
    setRejectReason('');
  };

  const handleUploadPhoto = (photoIdx: number) => {
    const newPhoto: Photo = {
      ...rect.photos[photoIdx].before,
      id: `${rect.photos[photoIdx].before.id}-after-${Date.now()}`,
      uploadTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
      url: rect.photos[photoIdx].before.url + '&t=' + Date.now(),
      thumbUrl: rect.photos[photoIdx].before.thumbUrl + '&t=' + Date.now(),
    };
    uploadRectificationPhoto(rect.id, photoIdx, newPhoto);
  };

  const handleSubmitAll = () => {
    submitRectificationPhotos(rect.id);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/rectification')}
            className="p-2 hover:bg-ink-100 rounded-sm transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-ink-600" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-ink-900 font-serif">
              {rect.projectName} - 整改详情
            </h1>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className={classNames('tag', getStatusColor(rect.status))}>
                {getStatusText(rect.status)}
              </span>
              <span className="tag tag-default">{getPriorityText(rect.priority)}</span>
              <span className="text-sm text-ink-500">任务编号：{rect.id}</span>
              {rect.rejectCount && rect.rejectCount > 0 && (
                <span className="tag tag-danger flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" />
                  已驳回 {rect.rejectCount} 次
                </span>
              )}
            </div>
          </div>
        </div>
        
        {rect.status === 'submitted' && (
          <div className="flex items-center gap-3">
            <button onClick={handleRejectClick} className="btn-secondary flex items-center gap-2">
              <X className="w-4 h-4" />
              驳回
            </button>
            <button onClick={handleApprove} className="btn-primary flex items-center gap-2">
              <Check className="w-4 h-4" />
              审核通过
            </button>
          </div>
        )}

        {isStorePhase && allPhotosUploaded && (
          <button onClick={handleSubmitAll} className="btn-primary flex items-center gap-2">
            <Send className="w-4 h-4" />
            全部提交审核
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          {rect.inspectionRemark && (
            <div className="card-static p-5 border-l-4 border-primary-500 bg-primary-50/30">
              <h3 className="section-title mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-600" />
                质检备注（来源）
              </h3>
              <p className="text-sm text-ink-700 bg-white p-3 rounded-sm border border-ink-100">
                {rect.inspectionRemark}
              </p>
            </div>
          )}

          {rect.problemPhotoDetails && rect.problemPhotoDetails.length > 0 && (
            <div className="card-static p-5">
              <h3 className="section-title mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-danger-600" />
                质检问题来源
                <span className="tag tag-danger ml-2">{rect.problemPhotoDetails.length} 张问题照片</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {rect.problemPhotoDetails.map((detail, idx) => (
                  <div key={idx} className="border border-danger-200 rounded-sm overflow-hidden bg-danger-50/30">
                    <div className="aspect-video bg-ink-100 overflow-hidden relative">
                      <img src={detail.photo.url} alt="" className="w-full h-full object-cover" />
                      <div className={classNames(
                        'absolute top-2 right-2 tag',
                        detail.status === 'retake' ? 'tag-warning' : 'tag-danger'
                      )}>
                        {detail.status === 'retake' ? '需重拍' : '需补授权'}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-sm font-medium text-ink-900 mb-1">
                        {detail.photo.angle} · {detail.photo.node}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {detail.issues.length > 0 ? detail.issues.map((issue, i) => (
                          <span key={i} className="text-[11px] bg-danger-100 text-danger-700 px-1.5 py-0.5 rounded">
                            {issueLabel(issue)}
                          </span>
                        )) : (
                          <span className="text-[11px] bg-danger-100 text-danger-700 px-1.5 py-0.5 rounded">
                            {detail.status === 'retake' ? '需重拍' : '需补授权'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card-static p-5">
            <h3 className="section-title mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary-600" />
              整改照片对比
              <span className="text-xs text-ink-400 font-normal ml-2">
                已上传 {rect.photos.filter(p => p.after).length} / {rect.photos.length}
              </span>
            </h3>
            
            <div className="space-y-5">
              {rect.photos.map((photo, idx) => (
                <div key={photo.id} className={classNames(
                  'border rounded-sm overflow-hidden transition-colors',
                  photo.status === 'rejected' && 'border-danger-300 bg-danger-50/20',
                  photo.status === 'approved' && 'border-success-300 bg-success-50/20',
                )}>
                  <div className="bg-ink-50 px-4 py-2.5 flex items-center justify-between border-b border-ink-100">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-medium text-ink-700">
                        第 {idx + 1} 组：{photo.before.angle}
                      </span>
                      <span className="text-xs text-ink-400">{photo.before.node}</span>
                      {photo.status === 'approved' && <span className="tag tag-success">已通过</span>}
                      {photo.status === 'rejected' && <span className="tag tag-danger">已驳回</span>}
                      {photo.status === 'submitted' && <span className="tag tag-info">待审核</span>}
                      {photo.status === 'pending' && photo.after && <span className="tag tag-info">已上传</span>}
                      {photo.status === 'pending' && !photo.after && <span className="tag tag-warning">待补拍</span>}
                    </div>
                    {photo.rejectReason && (
                      <span className="text-xs text-danger-600 bg-danger-50 px-2 py-1 rounded-sm">
                        驳回原因：{photo.rejectReason}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex">
                    <div className="flex-1 p-4 border-r border-ink-100">
                      <p className="text-xs text-ink-500 mb-2 font-medium">整改前（问题照片）</p>
                      <div className="aspect-square bg-ink-100 rounded-sm overflow-hidden">
                        <img src={photo.before.url} alt="" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    
                    <div className="w-12 flex items-center justify-center bg-ink-50">
                      <ArrowRight className="w-5 h-5 text-ink-300" />
                    </div>
                    
                    <div className="flex-1 p-4">
                      <p className="text-xs text-ink-500 mb-2 font-medium">整改后</p>
                      {photo.after ? (
                        <div className="aspect-square bg-ink-100 rounded-sm overflow-hidden relative group">
                          <img src={photo.after.url} alt="" className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2 bg-success-500/90 text-white text-[10px] px-1.5 py-0.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            {formatDate(photo.after.uploadTime, 'MM-DD HH:mm')}
                          </div>
                          {isStorePhase && (
                            <button
                              onClick={() => handleUploadPhoto(idx)}
                              className="absolute top-2 right-2 w-7 h-7 bg-primary-500/90 text-white rounded-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                              title="重新上传"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="aspect-square bg-ink-50 rounded-sm flex flex-col items-center justify-center text-ink-400 border border-dashed border-ink-200">
                          {isStorePhase ? (
                            <button
                              onClick={() => handleUploadPhoto(idx)}
                              className="flex flex-col items-center gap-1.5 hover:text-primary-600 transition-colors"
                            >
                              <Upload className="w-6 h-6" />
                              <span className="text-xs font-medium">上传整改后</span>
                              <span className="text-[10px] text-ink-400">点击模拟上传</span>
                            </button>
                          ) : (
                            <>
                              <ImageIcon className="w-8 h-8 mb-1" />
                              <span className="text-xs">待补拍</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {isStorePhase && allPhotosUploaded && rect.status !== 'submitted' && (
              <div className="mt-5 pt-5 border-t border-ink-100">
                <button
                  onClick={handleSubmitAll}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3"
                >
                  <Send className="w-4 h-4" />
                  提交所有整改照片待审核
                </button>
              </div>
            )}
          </div>

          <div className="card-static p-5">
            <h3 className="section-title mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" />
              处理记录 · 流转时间线
            </h3>
            
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary-300 via-primary-200 to-ink-200"></div>
              <div className="space-y-4">
                {rect.timeline.map((item, idx) => {
                  const isLast = idx === rect.timeline.length - 1;
                  return (
                    <div key={idx} className="relative pl-10">
                      <div className={classNames(
                        'absolute left-2 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                        isLast
                          ? 'bg-primary-500 border-primary-500 ring-4 ring-primary-100'
                          : 'bg-white border-primary-400'
                      )}>
                        <div className={classNames(
                          'w-1.5 h-1.5 rounded-full',
                          isLast ? 'bg-white' : 'bg-primary-500'
                        )}></div>
                      </div>
                      <div className={classNames(
                        'rounded-sm p-3 transition-colors',
                        isLast ? 'bg-primary-50 border border-primary-200' : 'bg-ink-50'
                      )}>
                        <div className="flex items-center justify-between mb-1">
                          <span className={classNames(
                            'font-medium text-sm',
                            isLast ? 'text-primary-700' : 'text-ink-900'
                          )}>{item.action}</span>
                          <span className="text-xs text-ink-400">{item.time}</span>
                        </div>
                        <p className="text-sm text-ink-600">{item.description}</p>
                        <p className="text-xs text-ink-400 mt-1">操作人：{item.operator}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card-static p-5">
            <h3 className="section-title mb-4">任务信息</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-start">
                <span className="text-ink-500">患者</span>
                <span className="text-ink-900 font-medium">{rect.patientName}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-ink-500">项目</span>
                <span className="text-ink-900">{rect.projectName}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-ink-500">门店</span>
                <span className="text-ink-900">{rect.storeName}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-ink-500">处理人</span>
                <span className="text-ink-900">{rect.handlerName}</span>
              </div>
              {rect.submitTime && (
                <div className="flex justify-between items-start">
                  <span className="text-ink-500">提交时间</span>
                  <span className="text-ink-900">{formatDate(rect.submitTime, 'MM-DD HH:mm')}</span>
                </div>
              )}
              {rect.auditTime && (
                <div className="flex justify-between items-start">
                  <span className="text-ink-500">审核时间</span>
                  <span className="text-ink-900">{formatDate(rect.auditTime, 'MM-DD HH:mm')}</span>
                </div>
              )}
              <div className="border-t border-ink-100 pt-3">
                <span className="text-ink-500 block mb-1">截止时间</span>
                <div className={classNames(
                  'font-medium',
                  daysRemaining < 0 ? 'text-danger-600' : daysRemaining <= 1 ? 'text-warning-600' : 'text-ink-900'
                )}>
                  {formatDate(rect.deadline, 'YYYY-MM-DD HH:mm')}
                  <span className="text-xs font-normal ml-2">
                    {daysRemaining < 0 
                      ? `(已超时 ${Math.abs(daysRemaining)} 天)`
                      : `(剩余 ${daysRemaining} 天)`
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="card-static p-5">
            <h3 className="section-title mb-4">问题清单</h3>
            <div className="space-y-2">
              {rect.issues.map((issue, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 bg-danger-50 rounded-sm">
                  <AlertTriangle className="w-4 h-4 text-danger-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-danger-700">{issueLabel(issue)}</span>
                </div>
              ))}
            </div>
          </div>

          {rect.lastRejectReason && (
            <div className="card-static p-5 border-l-4 border-danger-500">
              <h3 className="section-title mb-3 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-danger-600" />
                上次驳回原因
              </h3>
              <p className="text-sm text-danger-700 bg-danger-50 p-3 rounded-sm">
                {rect.lastRejectReason}
              </p>
            </div>
          )}

          {rect.status === 'submitted' && (
            <div className="card-static p-5">
              <h3 className="section-title mb-4">审核意见</h3>
              <textarea
                value={auditRemark}
                onChange={(e) => setAuditRemark(e.target.value)}
                placeholder="输入审核意见（驳回时必填）..."
                className="input-base h-24 resize-none text-sm mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleRejectClick}
                  className="btn-danger flex-1 flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  驳回
                </button>
                <button
                  onClick={handleApprove}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  通过
                </button>
              </div>
            </div>
          )}

          <div className="card-static p-5">
            <h3 className="section-title mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              关联病例
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 hover:bg-ink-50 rounded-sm transition-colors cursor-pointer">
                <Eye className="w-4 h-4 text-ink-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink-900">病例 {rect.caseId}</p>
                  <p className="text-xs text-ink-500">{rect.patientName} · {rect.projectName}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-300" />
              </div>
              <div className="flex items-center gap-3 p-2 hover:bg-ink-50 rounded-sm transition-colors cursor-pointer">
                <Shield className="w-4 h-4 text-ink-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink-900">质检 {rect.inspectionId}</p>
                  <p className="text-xs text-ink-500">操作人：张督导</p>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-300" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {rejectModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" onClick={() => setRejectModalOpen(false)}>
          <div className="bg-white rounded-md shadow-xl w-[480px] p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-ink-900 font-serif mb-2 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-danger-500" />
              驳回整改
            </h3>
            <p className="text-sm text-ink-500 mb-4">
              请填写驳回原因，门店将根据原因重新补拍
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入驳回原因，如：背景仍不统一、角度仍有偏差等..."
              className="input-base h-28 resize-none text-sm mb-5"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="btn-outline"
              >
                取消
              </button>
              <button
                onClick={handleConfirmReject}
                className="btn-danger flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
