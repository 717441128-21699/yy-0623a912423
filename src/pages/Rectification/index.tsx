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
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Shield,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStatusText, getPriorityText, classNames, getDaysRemaining, formatDate } from '@/utils';
import type { Rectification, Photo } from '@/types';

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
                            {issue}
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
                  <span className="text-sm text-danger-700">{issue}</span>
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-md shadow-xl w-[480px] p-6 animate-slide-up">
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
