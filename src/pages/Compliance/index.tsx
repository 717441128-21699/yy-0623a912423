import { useState } from 'react';
import {
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  Eye,
  EyeOff,
  Upload,
  Download,
  FileText,
  Calendar,
  User,
  MapPin,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Ban,
  CheckCircle2,
  History,
  Clock,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { classNames, formatDate } from '@/utils';
import type { MaskRecord } from '@/types';

export default function Compliance() {
  const { cases, maskCase, unmaskCase, batchMaskCases } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'authorized' | 'unauthorized'>('all');
  const [filterMasked, setFilterMasked] = useState<'all' | 'masked' | 'unmasked'>('all');
  const [showRecoveryFilter, setShowRecoveryFilter] = useState(false);
  const [selectedCases, setSelectedCases] = useState<string[]>([]);

  const [maskModalOpen, setMaskModalOpen] = useState(false);
  const [maskTarget, setMaskTarget] = useState<{ type: 'single' | 'batch'; caseId?: string; action: 'mask' | 'unmask' } | null>(null);
  const [maskReason, setMaskReason] = useState('');

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyCase, setHistoryCase] = useState<{ id: string; name: string; records: MaskRecord[] } | null>(null);

  const filteredCases = cases.filter(c => {
    if (searchText && !c.patientName.includes(searchText) && !c.projectName.includes(searchText)) return false;
    if (filterStatus === 'authorized' && !c.hasAuthorization) return false;
    if (filterStatus === 'unauthorized' && c.hasAuthorization) return false;
    if (filterMasked === 'masked' && !c.isMasked) return false;
    if (filterMasked === 'unmasked' && c.isMasked) return false;
    if (showRecoveryFilter && !c.hasRecoveryPhotos) return false;
    return true;
  });

  const openMaskModal = (type: 'single' | 'batch', action: 'mask' | 'unmask', caseId?: string) => {
    setMaskTarget({ type, caseId, action });
    setMaskReason(action === 'mask' ? '含恢复期不适宜公开照片' : '客户确认合规，恢复展示');
    setMaskModalOpen(true);
  };

  const handleConfirmMask = () => {
    if (!maskTarget) return;

    if (maskTarget.type === 'single' && maskTarget.caseId) {
      if (maskTarget.action === 'mask') {
        maskCase(maskTarget.caseId, maskReason || undefined);
      } else {
        unmaskCase(maskTarget.caseId, maskReason || undefined);
      }
    } else if (maskTarget.type === 'batch') {
      if (maskTarget.action === 'mask') {
        batchMaskCases(selectedCases, maskReason || undefined);
      }
      setSelectedCases([]);
    }

    setMaskModalOpen(false);
    setMaskTarget(null);
    setMaskReason('');
  };

  const handleViewHistory = (caseId: string) => {
    const caseItem = cases.find(c => c.id === caseId);
    if (caseItem) {
      setHistoryCase({
        id: caseId,
        name: `${caseItem.projectName} · ${caseItem.patientName}`,
        records: caseItem.maskRecords || [],
      });
      setHistoryModalOpen(true);
    }
  };

  const toggleSelect = (caseId: string) => {
    setSelectedCases(prev => 
      prev.includes(caseId) 
        ? prev.filter(id => id !== caseId)
        : [...prev, caseId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCases.length === filteredCases.length) {
      setSelectedCases([]);
    } else {
      setSelectedCases(filteredCases.map(c => c.id));
    }
  };

  const stats = {
    total: cases.length,
    authorized: cases.filter(c => c.hasAuthorization).length,
    unauthorized: cases.filter(c => !c.hasAuthorization).length,
    hasRecovery: cases.filter(c => c.hasRecoveryPhotos).length,
    masked: cases.filter(c => c.isMasked).length,
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">案例合规</h1>
          <p className="text-sm text-ink-500 mt-1">营销案例授权管理与合规检查</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2">
            <Upload className="w-4 h-4" />
            批量导入授权书
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" />
            导出合规清单
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-5">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-ink-600 font-medium">案例总数</p>
            <FileText className="w-5 h-5 text-primary-500" />
          </div>
          <p className="text-3xl font-semibold text-ink-900 font-serif">{stats.total}</p>
          <p className="text-xs text-ink-400 mt-2">全部营销案例</p>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-ink-600 font-medium">已授权</p>
            <ShieldCheck className="w-5 h-5 text-success-500" />
          </div>
          <p className="text-3xl font-semibold text-success-600 font-serif">{stats.authorized}</p>
          <p className="text-xs text-ink-400 mt-2">
            占比 {((stats.authorized / stats.total) * 100).toFixed(1)}%
          </p>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-ink-600 font-medium">未授权</p>
            <ShieldAlert className="w-5 h-5 text-danger-500" />
          </div>
          <p className="text-3xl font-semibold text-danger-600 font-serif">{stats.unauthorized}</p>
          <p className="text-xs text-ink-400 mt-2">
            存在合规风险
          </p>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-ink-600 font-medium">含恢复期照片</p>
            <EyeOff className="w-5 h-5 text-warning-500" />
          </div>
          <p className="text-3xl font-semibold text-warning-600 font-serif">{stats.hasRecovery}</p>
          <p className="text-xs text-ink-400 mt-2">需屏蔽不适宜公开照片</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-ink-600 font-medium">已屏蔽</p>
            <Ban className="w-5 h-5 text-ink-500" />
          </div>
          <p className="text-3xl font-semibold text-ink-700 font-serif">{stats.masked}</p>
          <p className="text-xs text-ink-400 mt-2">已屏蔽不可直接查看</p>
        </div>
      </div>

      <div className="card-static p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-wrap">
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
            
            <div className="flex items-center gap-1 bg-ink-50 rounded-sm p-1">
              {[
                { value: 'all', label: '全部' },
                { value: 'authorized', label: '已授权' },
                { value: 'unauthorized', label: '未授权' },
              ].map(tab => (
                <button
                  key={tab.value}
                  onClick={() => setFilterStatus(tab.value as 'all' | 'authorized' | 'unauthorized')}
                  className={classNames(
                    'px-3 py-1.5 text-sm rounded-sm transition-colors',
                    filterStatus === tab.value
                      ? 'bg-white text-primary-600 shadow-sm font-medium'
                      : 'text-ink-500 hover:text-ink-700'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showRecoveryFilter}
                onChange={(e) => setShowRecoveryFilter(e.target.checked)}
                className="w-4 h-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-ink-600">仅显示含恢复期照片</span>
            </label>

            <div className="flex items-center gap-1 bg-ink-50 rounded-sm p-1">
              {[
                { value: 'all', label: '全部屏蔽' },
                { value: 'masked', label: '已屏蔽' },
                { value: 'unmasked', label: '未屏蔽' },
              ].map(tab => (
                <button
                  key={tab.value}
                  onClick={() => setFilterMasked(tab.value as 'all' | 'masked' | 'unmasked')}
                  className={classNames(
                    'px-3 py-1.5 text-xs rounded-sm transition-colors',
                    filterMasked === tab.value
                      ? 'bg-white text-primary-600 shadow-sm font-medium'
                      : 'text-ink-500 hover:text-ink-700'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {selectedCases.length > 0 && (
              <span className="text-sm text-primary-600 font-medium">
                已选 {selectedCases.length} 项
              </span>
            )}
            <span className="text-sm text-ink-500">共 {filteredCases.length} 条记录</span>
          </div>
        </div>
      </div>

      <div className="card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-100">
                <th className="w-12 py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedCases.length === filteredCases.length && filteredCases.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500"
                  />
                </th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">案例</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">门店</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">医生</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">授权状态</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">屏蔽状态</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">恢复期照片</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">授权有效期</th>
                <th className="text-left text-xs font-medium text-ink-500 uppercase tracking-wider py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {filteredCases.map((caseItem) => (
                <tr key={caseItem.id} className="hover:bg-ink-50 transition-colors">
                  <td className="py-4 px-4">
                    <input
                      type="checkbox"
                      checked={selectedCases.includes(caseItem.id)}
                      onChange={() => toggleSelect(caseItem.id)}
                      className="w-4 h-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500"
                    />
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-ink-100 rounded-sm overflow-hidden relative">
                        {caseItem.photos[0] && (
                          <img
                            src={caseItem.photos[0].url}
                            alt=""
                            className={classNames(
                              'w-full h-full object-cover transition-all duration-300',
                              caseItem.isMasked && 'blur-lg scale-110 brightness-50',
                              !caseItem.hasAuthorization && !caseItem.isMasked && 'blur-sm'
                            )}
                          />
                        )}
                        {(caseItem.isMasked || !caseItem.hasAuthorization) && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <EyeOff className="w-4 h-4 text-white" />
                          </div>
                        )}
                        {caseItem.isMasked && (
                          <div className="absolute top-0 left-0 right-0 bg-ink-900/80 text-white text-[10px] text-center py-0.5">
                            已屏蔽
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className={classNames(
                            'font-medium',
                            caseItem.isMasked ? 'text-ink-400' : 'text-ink-900'
                          )}>
                            {caseItem.projectName}
                          </p>
                          {caseItem.maskRecords && caseItem.maskRecords.length > 0 && (
                            <span className="text-[10px] bg-ink-100 text-ink-500 px-1.5 py-0.5 rounded">
                              有历史记录
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-500">{caseItem.patientName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-ink-700">{caseItem.storeName}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-ink-700">{caseItem.doctorName}</span>
                  </td>
                  <td className="py-4 px-4">
                    {caseItem.hasAuthorization ? (
                      <span className="tag tag-success inline-flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        已授权
                      </span>
                    ) : (
                      <span className="tag tag-danger inline-flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        未授权
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {caseItem.isMasked ? (
                      <span className="tag tag-default inline-flex items-center gap-1 bg-ink-100 text-ink-600">
                        <Ban className="w-3 h-3" />
                        已屏蔽
                      </span>
                    ) : (
                      <span className="tag tag-success inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        正常
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {caseItem.hasRecoveryPhotos ? (
                      <span className="tag tag-warning inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        含恢复期
                      </span>
                    ) : (
                      <span className="tag tag-default">无</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {caseItem.hasAuthorization ? (
                      <span className="text-sm text-ink-700">2027-06-15</span>
                    ) : (
                      <span className="text-sm text-ink-400">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        查看
                      </button>
                      {!caseItem.hasAuthorization && (
                        <button className="text-success-600 hover:text-success-700 text-sm">
                          上传授权
                        </button>
                      )}
                      {caseItem.isMasked ? (
                        <button
                          onClick={() => openMaskModal('single', 'unmask', caseItem.id)}
                          className="text-ink-600 hover:text-ink-700 text-sm"
                        >
                          取消屏蔽
                        </button>
                      ) : caseItem.hasRecoveryPhotos ? (
                        <button
                          onClick={() => openMaskModal('single', 'mask', caseItem.id)}
                          className="text-warning-600 hover:text-warning-700 text-sm"
                        >
                          屏蔽处理
                        </button>
                      ) : null}
                      {(caseItem.maskRecords && caseItem.maskRecords.length > 0 || caseItem.isMasked) && (
                        <button
                          onClick={() => handleViewHistory(caseItem.id)}
                          className="text-ink-500 hover:text-ink-700 text-sm inline-flex items-center gap-1"
                        >
                          <History className="w-3 h-3" />
                          记录
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCases.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 ml-[120px] bg-white rounded-md shadow-lg border border-ink-100 px-5 py-3 flex items-center gap-4 z-50 animate-slide-up">
          <span className="text-sm text-ink-600">
            已选择 <span className="font-medium text-primary-600">{selectedCases.length}</span> 项
          </span>
          <div className="h-4 w-px bg-ink-200"></div>
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            批量授权
          </button>
          <button
            onClick={() => openMaskModal('batch', 'mask')}
            className="text-sm text-warning-600 hover:text-warning-700 font-medium"
          >
            批量屏蔽
          </button>
          <button
            onClick={() => setSelectedCases([])}
            className="text-sm text-danger-600 hover:text-danger-700 font-medium"
          >
            取消选择
          </button>
        </div>
      )}

      {maskModalOpen && maskTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-md shadow-xl w-[460px] p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-ink-900 font-serif flex items-center gap-2">
                <Ban className="w-5 h-5 text-warning-600" />
                {maskTarget.action === 'mask' ? '确认屏蔽案例' : '确认取消屏蔽'}
              </h3>
              <button
                onClick={() => setMaskModalOpen(false)}
                className="p-1 hover:bg-ink-100 rounded-sm transition-colors"
              >
                <X className="w-5 h-5 text-ink-400" />
              </button>
            </div>
            <p className="text-sm text-ink-500 mb-4">
              {maskTarget.type === 'single' 
                ? '请确认处理以下案例，处理后将记录审计日志：'
                : `请确认处理已选中的 ${selectedCases.length} 个案例，处理后将记录审计日志：`
              }
            </p>
            {maskTarget.type === 'single' && (
              <div className="bg-ink-50 rounded-sm p-3 mb-4">
                <p className="text-sm text-ink-900 font-medium">
                  {cases.find(c => c.id === maskTarget.caseId)?.projectName}
                </p>
                <p className="text-xs text-ink-500 mt-0.5">
                  {cases.find(c => c.id === maskTarget.caseId)?.patientName} · 
                  {cases.find(c => c.id === maskTarget.caseId)?.storeName}
                </p>
              </div>
            )}
            <div className="mb-5">
              <label className="text-sm font-medium text-ink-700 block mb-2">
                处理原因 <span className="text-ink-400 font-normal">(方便后续审计)</span>
              </label>
              <textarea
                value={maskReason}
                onChange={(e) => setMaskReason(e.target.value)}
                placeholder="请输入处理原因..."
                className="input-base h-24 resize-none text-sm"
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {maskTarget.action === 'mask' ? [
                  '含恢复期不适宜公开照片',
                  '未获得客户书面授权',
                  '客户要求屏蔽',
                ].map(r => (
                  <button
                    key={r}
                    onClick={() => setMaskReason(r)}
                    className={classNames(
                      'text-xs px-2.5 py-1 rounded-sm border transition-colors',
                      maskReason === r
                        ? 'bg-primary-50 border-primary-300 text-primary-700'
                        : 'bg-white border-ink-200 text-ink-600 hover:border-primary-200'
                    )}
                  >
                    {r}
                  </button>
                )) : [
                  '客户补充了授权文件',
                  '客户确认可公开',
                  '内部合规审核通过',
                ].map(r => (
                  <button
                    key={r}
                    onClick={() => setMaskReason(r)}
                    className={classNames(
                      'text-xs px-2.5 py-1 rounded-sm border transition-colors',
                      maskReason === r
                        ? 'bg-primary-50 border-primary-300 text-primary-700'
                        : 'bg-white border-ink-200 text-ink-600 hover:border-primary-200'
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setMaskModalOpen(false)}
                className="btn-outline"
              >
                取消
              </button>
              <button
                onClick={handleConfirmMask}
                className={maskTarget.action === 'mask' ? 'btn-danger flex items-center gap-2' : 'btn-primary flex items-center gap-2'}
              >
                {maskTarget.action === 'mask' ? (
                  <>
                    <Ban className="w-4 h-4" />
                    确认屏蔽
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    确认取消屏蔽
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {historyModalOpen && historyCase && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-md shadow-xl w-[540px] max-h-[70vh] flex flex-col animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-ink-100">
              <div>
                <h3 className="text-lg font-semibold text-ink-900 font-serif flex items-center gap-2">
                  <History className="w-5 h-5 text-primary-600" />
                  屏蔽处理记录
                </h3>
                <p className="text-xs text-ink-500 mt-1">{historyCase.name}</p>
              </div>
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="p-1 hover:bg-ink-100 rounded-sm transition-colors"
              >
                <X className="w-5 h-5 text-ink-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {historyCase.records.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <History className="w-12 h-12 text-ink-200 mb-3" />
                  <p className="text-sm text-ink-400">暂无屏蔽处理记录</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary-300 via-ink-200 to-ink-100"></div>
                  <div className="space-y-4">
                    {[...historyCase.records].reverse().map((record, idx) => {
                      const isLatest = idx === 0;
                      return (
                        <div key={record.id} className="relative pl-10">
                          <div className={classNames(
                            'absolute left-2 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                            isLatest
                              ? 'bg-primary-500 border-primary-500 ring-4 ring-primary-100'
                              : record.action === 'mask'
                              ? 'bg-danger-500 border-danger-400'
                              : 'bg-success-500 border-success-400'
                          )}>
                            <div className={classNames(
                              'w-1.5 h-1.5 rounded-full',
                              isLatest ? 'bg-white' : 'bg-white'
                            )}></div>
                          </div>
                          <div className={classNames(
                            'rounded-sm p-3 transition-colors border',
                            isLatest ? 'bg-primary-50 border-primary-200' : 'bg-ink-50 border-ink-100'
                          )}>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className={classNames(
                                'tag text-xs inline-flex items-center gap-1',
                                record.action === 'mask' ? 'tag-danger' : 'tag-success'
                              )}>
                                {record.action === 'mask' ? (
                                  <><Ban className="w-3 h-3" /> 屏蔽处理</>
                                ) : (
                                  <><CheckCircle2 className="w-3 h-3" /> 取消屏蔽</>
                                )}
                              </span>
                              <span className="text-xs text-ink-400 inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(record.time, 'MM-DD HH:mm')}
                              </span>
                            </div>
                            {record.reason && (
                              <p className="text-sm text-ink-700 bg-white/60 p-2 rounded-sm border border-ink-100 mb-2">
                                原因：{record.reason}
                              </p>
                            )}
                            <p className="text-xs text-ink-500">处理人：{record.operator}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-ink-100 flex justify-end">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="btn-outline"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
