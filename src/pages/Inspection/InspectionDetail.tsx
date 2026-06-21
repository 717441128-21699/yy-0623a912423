import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Check,
  X,
  AlertTriangle,
  ShieldAlert,
  Send,
  FileText,
  User,
  MapPin,
  Calendar,
  Image as ImageIcon,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { QUALITY_ISSUES } from '@/types';
import { getStatusText, classNames, formatDate } from '@/utils';
import type { Photo } from '@/types';

export default function InspectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases, setPhotoInspection, submitInspection, inspectionResults } = useAppStore();
  
  const caseItem = cases.find(c => c.id === id);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [showStandard, setShowStandard] = useState(false);
  const [remark, setRemark] = useState('');
  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);

  useEffect(() => {
    setSelectedPhotoIdx(0);
    setSelectedIssues([]);
    setRemark('');
  }, [id]);

  if (!caseItem) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <FileText className="w-12 h-12 text-ink-300 mb-4" />
        <p className="text-ink-500">病例不存在</p>
        <button
          onClick={() => navigate('/inspection')}
          className="btn-outline mt-4"
        >
          返回列表
        </button>
      </div>
    );
  }

  const photos = caseItem.photos;
  const currentPhoto = photos[selectedPhotoIdx];
  const currentResult = inspectionResults[id!]?.[selectedPhotoIdx];

  const handlePrev = () => {
    setSelectedPhotoIdx(Math.max(0, selectedPhotoIdx - 1));
    setSelectedIssues([]);
  };

  const handleNext = () => {
    setSelectedPhotoIdx(Math.min(photos.length - 1, selectedPhotoIdx + 1));
    setSelectedIssues([]);
  };

  const handleMarkStatus = (status: 'qualified' | 'retake' | 'reauthorize') => {
    const issues = status === 'qualified' ? [] : selectedIssues;
    setPhotoInspection(currentPhoto.id, status, issues);
    
    if (selectedPhotoIdx < photos.length - 1) {
      setTimeout(() => {
        setSelectedPhotoIdx(selectedPhotoIdx + 1);
        setSelectedIssues([]);
      }, 300);
    }
  };

  const toggleIssue = (issueId: string) => {
    setSelectedIssues(prev => 
      prev.includes(issueId) 
        ? prev.filter(i => i !== issueId)
        : [...prev, issueId]
    );
  };

  const handleSubmit = () => {
    submitInspection(id!);
    navigate('/inspection');
  };

  const allPhotosChecked = photos.every((_, idx) => inspectionResults[id!]?.[idx]);

  const getIssueLabel = (issueId: string) => {
    const issue = QUALITY_ISSUES.find(i => i.id === issueId);
    return issue?.label || issueId;
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/inspection')}
            className="p-2 hover:bg-ink-100 rounded-sm transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-ink-600" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-ink-900 font-serif">
              {caseItem.projectName} - 影像质检
            </h1>
            <div className="flex items-center gap-4 text-sm text-ink-500 mt-1">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {caseItem.patientName}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {caseItem.storeName}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {caseItem.surgeryDate}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink-500">
            已检查 {Object.keys(inspectionResults[id!] || {}).length} / {photos.length} 张
          </span>
          <button
            onClick={handleSubmit}
            disabled={!allPhotosChecked}
            className="btn-primary flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            提交质检
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        <div className="w-40 flex-shrink-0 card-static p-3 overflow-y-auto">
          <p className="text-xs font-medium text-ink-500 mb-3 flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5" />
            照片列表 ({photos.length})
          </p>
          <div className="space-y-2">
            {photos.map((photo, idx) => {
              const result = inspectionResults[id!]?.[idx];
              return (
                <div
                  key={photo.id}
                  onClick={() => setSelectedPhotoIdx(idx)}
                  className={classNames(
                    'relative cursor-pointer rounded-sm overflow-hidden border-2 transition-all',
                    selectedPhotoIdx === idx
                      ? 'border-primary-500'
                      : 'border-transparent hover:border-ink-200'
                  )}
                >
                  <img
                    src={photo.url}
                    alt=""
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs px-1.5 py-1">
                    <div className="truncate">{photo.angle}</div>
                    <div className="text-ink-300 text-[10px]">{photo.node}</div>
                  </div>
                  {result && (
                    <div className={classNames(
                      'absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center',
                      result.status === 'qualified' && 'bg-success-500',
                      result.status === 'retake' && 'bg-warning-500',
                      result.status === 'reauthorize' && 'bg-danger-500',
                    )}>
                      {result.status === 'qualified' && <Check className="w-3 h-3 text-white" />}
                      {result.status === 'retake' && <AlertTriangle className="w-3 h-3 text-white" />}
                      {result.status === 'reauthorize' && <ShieldAlert className="w-3 h-3 text-white" />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 card-static flex flex-col min-w-0">
          <div className="flex-1 relative bg-ink-900 flex items-center justify-center overflow-hidden">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
              <span className="bg-black/50 text-white text-sm px-3 py-1.5 rounded-sm">
                {currentPhoto.angle} · {currentPhoto.node}
              </span>
              <span className="bg-black/50 text-white text-xs px-2 py-1 rounded-sm">
                {zoom}%
              </span>
            </div>
            
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-black/50 rounded-sm p-1">
              <button
                onClick={() => setZoom(Math.max(25, zoom - 25))}
                className="p-1.5 hover:bg-white/20 rounded-sm transition-colors"
              >
                <ZoomOut className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={() => setZoom(Math.min(200, zoom + 25))}
                className="p-1.5 hover:bg-white/20 rounded-sm transition-colors"
              >
                <ZoomIn className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={() => setShowStandard(!showStandard)}
                className={classNames(
                  'p-1.5 rounded-sm transition-colors text-xs',
                  showStandard ? 'bg-primary-500 text-white' : 'hover:bg-white/20 text-white'
                )}
              >
                标准
              </button>
            </div>

            <button
              onClick={handlePrev}
              disabled={selectedPhotoIdx === 0}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            
            <button
              onClick={handleNext}
              disabled={selectedPhotoIdx === photos.length - 1}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>

            <div 
              className="transition-transform duration-200"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <img
                src={currentPhoto.url}
                alt=""
                className="max-h-[60vh] max-w-full object-contain"
              />
            </div>

            {showStandard && (
              <div className="absolute right-4 bottom-4 w-64 bg-white rounded-sm shadow-lg p-4 animate-slide-left">
                <h4 className="font-medium text-ink-900 text-sm mb-2">拍摄标准参考</h4>
                <div className="space-y-2 text-xs text-ink-600">
                  <div className="flex items-start gap-2">
                    <span className="text-primary-600 font-medium">角度：</span>
                    <span>{currentPhoto.angle}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary-600 font-medium">要求：</span>
                    <span>面部居中，双耳对称，表情自然</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary-600 font-medium">节点：</span>
                    <span>{currentPhoto.node}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-ink-100 p-4 bg-ink-50">
            <div className="flex items-center gap-4">
              <p className="text-sm font-medium text-ink-700 flex-shrink-0">质检结果：</p>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleMarkStatus('qualified')}
                  className={classNames(
                    'px-4 py-2 rounded-sm text-sm font-medium transition-all flex items-center gap-2 border',
                    currentResult?.status === 'qualified'
                      ? 'bg-success-500 text-white border-success-500'
                      : 'bg-white text-success-600 border-success-300 hover:bg-success-50'
                  )}
                >
                  <Check className="w-4 h-4" />
                  合格
                </button>
                
                <button
                  onClick={() => handleMarkStatus('retake')}
                  disabled={selectedIssues.length === 0}
                  className={classNames(
                    'px-4 py-2 rounded-sm text-sm font-medium transition-all flex items-center gap-2 border',
                    currentResult?.status === 'retake'
                      ? 'bg-warning-500 text-white border-warning-500'
                      : 'bg-white text-warning-600 border-warning-300 hover:bg-warning-50',
                    selectedIssues.length === 0 && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <AlertTriangle className="w-4 h-4" />
                  需重拍
                </button>
                
                <button
                  onClick={() => handleMarkStatus('reauthorize')}
                  className={classNames(
                    'px-4 py-2 rounded-sm text-sm font-medium transition-all flex items-center gap-2 border',
                    currentResult?.status === 'reauthorize'
                      ? 'bg-danger-500 text-white border-danger-500'
                      : 'bg-white text-danger-600 border-danger-300 hover:bg-danger-50'
                  )}
                >
                  <ShieldAlert className="w-4 h-4" />
                  需补授权
                </button>
              </div>

              <div className="flex-1" />

              <span className="text-xs text-ink-400">
                键盘 ← → 切换照片
              </span>
            </div>
            
            <div className="mt-4">
              <p className="text-sm font-medium text-ink-700 mb-2">问题原因（需重拍时必选）：</p>
              <div className="flex flex-wrap gap-2">
                {QUALITY_ISSUES.map(issue => (
                  <button
                    key={issue.id}
                    onClick={() => toggleIssue(issue.id)}
                    className={classNames(
                      'px-3 py-1.5 text-xs rounded-sm border transition-all',
                      selectedIssues.includes(issue.id)
                        ? 'bg-primary-50 border-primary-400 text-primary-700'
                        : 'bg-white border-ink-200 text-ink-600 hover:border-primary-300'
                    )}
                  >
                    {issue.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-ink-700 block mb-2">备注说明：</label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="输入质检备注说明..."
                className="input-base h-20 resize-none text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
