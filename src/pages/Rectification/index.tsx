import { useState } from 'react';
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
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStatusText, getPriorityText, classNames, getDaysRemaining, formatDate } from '@/utils';
import type { Rectification } from '@/types';

const statusTabs = [
  { key: 'all', label: '全部', icon: Filter },
  { key: 'pending', label: '待处理', icon: AlertTriangle },
  { key: 'processing', label: '整改中', icon: Clock },
  { key: 'submitted', label: '待审核', icon: Send },
  { key: 'completed', label: '已完成', icon: CheckCircle },
  { key: 'overdue', label: '已超时', icon: XCircle },
];

export default function Rectification() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  if (id) {
    return <RectificationDetail />;
  }
  
  return <RectificationList />;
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
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">整改跟踪</h1>
          <p className="text-sm text-ink-500 mt-1">整改任务下发、跟踪与审核管理</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Send className="w-4 h-4" />
          批量下发
        </button>
      </div>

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
                            {issue}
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
    </div>
  );
}

function RectificationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { rectifications, approveRectification, rejectRectification } = useAppStore();
  const [remark, setRemark] = useState('');
  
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
    navigate('/rectification');
  };

  const handleReject = () => {
    rejectRectification(rect.id);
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
            <div className="flex items-center gap-3 mt-1">
              <span className={classNames('tag', getStatusColor(rect.status))}>
                {getStatusText(rect.status)}
              </span>
              <span className="tag tag-default">{getPriorityText(rect.priority)}</span>
              <span className="text-sm text-ink-500">
                任务编号：{rect.id}
              </span>
            </div>
          </div>
        </div>
        
        {rect.status === 'submitted' && (
          <div className="flex items-center gap-3">
            <button onClick={handleReject} className="btn-secondary flex items-center gap-2">
              <X className="w-4 h-4" />
              驳回
            </button>
            <button onClick={handleApprove} className="btn-primary flex items-center gap-2">
              <Check className="w-4 h-4" />
              通过
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          <div className="card-static p-5">
            <h3 className="section-title mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary-600" />
              整改照片对比
            </h3>
            
            <div className="space-y-5">
              {rect.photos.map((photo, idx) => (
                <div key={photo.id} className="border border-ink-100 rounded-sm overflow-hidden">
                  <div className="bg-ink-50 px-4 py-2 flex items-center justify-between border-b border-ink-100">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-ink-700">
                        第 {idx + 1} 组：{photo.before.angle}
                      </span>
                      {photo.status === 'approved' && <span className="tag tag-success">已通过</span>}
                      {photo.status === 'rejected' && <span className="tag tag-danger">已驳回</span>}
                      {photo.status === 'submitted' && <span className="tag tag-info">待审核</span>}
                      {photo.status === 'pending' && <span className="tag tag-warning">待补拍</span>}
                    </div>
                    <span className="text-xs text-ink-400">{photo.before.node}</span>
                  </div>
                  
                  <div className="flex">
                    <div className="flex-1 p-4 border-r border-ink-100">
                      <p className="text-xs text-ink-500 mb-2">整改前</p>
                      <div className="aspect-square bg-ink-100 rounded-sm overflow-hidden">
                        <img src={photo.before.url} alt="" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    
                    <div className="w-12 flex items-center justify-center bg-ink-50">
                      <ArrowRight className="w-5 h-5 text-ink-300" />
                    </div>
                    
                    <div className="flex-1 p-4">
                      <p className="text-xs text-ink-500 mb-2">整改后</p>
                      {photo.after ? (
                        <div className="aspect-square bg-ink-100 rounded-sm overflow-hidden">
                          <img src={photo.after.url} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="aspect-square bg-ink-50 rounded-sm flex flex-col items-center justify-center text-ink-400">
                          <ImageIcon className="w-8 h-8 mb-1" />
                          <span className="text-xs">待补拍</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-static p-5">
            <h3 className="section-title mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" />
              处理记录
            </h3>
            
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-ink-200"></div>
              <div className="space-y-4">
                {rect.timeline.map((item, idx) => (
                  <div key={idx} className="relative pl-10">
                    <div className="absolute left-2 top-1 w-5 h-5 rounded-full bg-primary-100 border-2 border-primary-500 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-primary-500 rounded-full"></div>
                    </div>
                    <div className="bg-ink-50 rounded-sm p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-ink-900 text-sm">{item.action}</span>
                        <span className="text-xs text-ink-400">{item.time}</span>
                      </div>
                      <p className="text-sm text-ink-600">{item.description}</p>
                      <p className="text-xs text-ink-400 mt-1">操作人：{item.operator}</p>
                    </div>
                  </div>
                ))}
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
                  <span className="text-sm text-danger-700">{issue}</span>
                </div>
              ))}
            </div>
          </div>

          {rect.status === 'submitted' && (
            <div className="card-static p-5">
              <h3 className="section-title mb-4">审核意见</h3>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="输入审核意见..."
                className="input-base h-24 resize-none text-sm mb-4"
              />
              <div className="flex gap-3">
                <button onClick={handleReject} className="btn-danger flex-1 flex items-center justify-center gap-2">
                  <X className="w-4 h-4" />
                  驳回
                </button>
                <button onClick={handleApprove} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  通过
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
