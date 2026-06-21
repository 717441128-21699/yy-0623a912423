import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Shuffle,
  ChevronRight,
  Calendar,
  User,
  MapPin,
  ClipboardList,
  Check,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStatusText, classNames, formatDate } from '@/utils';
import type { CaseItem } from '@/types';

export default function InspectionList() {
  const navigate = useNavigate();
  const { stores, cases, getRandomCases } = useAppStore();
  
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [sampleCount, setSampleCount] = useState(10);
  const [sampledCases, setSampledCases] = useState<CaseItem[]>([]);
  const [hasSampled, setHasSampled] = useState(false);
  const [searchText, setSearchText] = useState('');

  const projects = [...new Set(cases.map(c => c.projectName))];

  const handleSample = () => {
    const result = getRandomCases(sampleCount, selectedStore || undefined, selectedProject || undefined);
    setSampledCases(result);
    setHasSampled(true);
  };

  const filteredCases = hasSampled ? sampledCases : cases.filter(c => {
    if (searchText) {
      return c.patientName.includes(searchText) || 
             c.projectName.includes(searchText) ||
             c.doctorName.includes(searchText);
    }
    if (selectedStore) return c.storeId === selectedStore;
    if (selectedProject) return c.projectName === selectedProject;
    return true;
  });

  const statusColors: Record<string, string> = {
    pending: 'tag-default',
    inspecting: 'tag-info',
    qualified: 'tag-success',
    rectifying: 'tag-warning',
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">质检抽查</h1>
          <p className="text-sm text-ink-500 mt-1">随机抽取病例进行影像质量检查</p>
        </div>
      </div>

      <div className="card-static p-5">
        <div className="flex items-center gap-4 mb-4">
          <h3 className="font-medium text-ink-900 flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary-600" />
            抽查条件
          </h3>
        </div>
        
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div>
            <label className="label-base block mb-1.5">选择门店</label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="input-base text-sm"
            >
              <option value="">全部门店</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-base block mb-1.5">项目类型</label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="input-base text-sm"
            >
              <option value="">全部项目</option>
              {projects.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-base block mb-1.5">抽查数量</label>
            <input
              type="number"
              value={sampleCount}
              onChange={(e) => setSampleCount(Math.max(1, parseInt(e.target.value) || 1))}
              min={1}
              max={100}
              className="input-base text-sm"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleSample}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <Shuffle className="w-4 h-4" />
              随机抽取
            </button>
          </div>
        </div>
        
        {hasSampled && (
          <div className="flex items-center justify-between pt-3 border-t border-ink-100">
            <div className="flex items-center gap-2 text-sm">
              <Check className="w-4 h-4 text-success-500" />
              <span className="text-ink-600">
                已随机抽取 <span className="font-medium text-primary-600">{sampledCases.length}</span> 份病例
              </span>
            </div>
            <button
              onClick={() => { setHasSampled(false); setSampledCases([]); }}
              className="text-sm text-ink-500 hover:text-primary-600 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              取消抽取
            </button>
          </div>
        )}
      </div>

      <div className="card-static overflow-hidden">
        <div className="p-4 border-b border-ink-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder="搜索病例、患者、医生..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-64 pl-9 pr-4 py-2 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400"
              />
            </div>
          </div>
          <div className="text-sm text-ink-500">
            共 {filteredCases.length} 份病例
          </div>
        </div>

        <div className="divide-y divide-ink-50">
          {filteredCases.map((caseItem) => (
            <div
              key={caseItem.id}
              className="p-4 hover:bg-ink-50 transition-colors cursor-pointer group"
              onClick={() => navigate(`/inspection/${caseItem.id}`)}
            >
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-ink-100 rounded-sm overflow-hidden flex-shrink-0 relative">
                  {caseItem.photos[0] && (
                    <img
                      src={caseItem.photos[0].url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-1.5 py-0.5 text-center">
                    {caseItem.photos.length}张
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="font-medium text-ink-900 truncate">{caseItem.projectName}</h4>
                    <span className={classNames('tag', statusColors[caseItem.status])}>
                      {getStatusText(caseItem.status)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm text-ink-500">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      {caseItem.patientName}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ClipboardList className="w-3.5 h-3.5" />
                      {caseItem.doctorName}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {caseItem.storeName}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-2 text-xs text-ink-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      手术日期：{caseItem.surgeryDate}
                    </div>
                    <div>病例编号：{caseItem.id}</div>
                  </div>
                </div>
                
                <div className="flex-shrink-0 flex items-center gap-2">
                  <button className="btn-outline text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    开始质检
                  </button>
                  <ChevronRight className="w-5 h-5 text-ink-300 group-hover:text-primary-500 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
