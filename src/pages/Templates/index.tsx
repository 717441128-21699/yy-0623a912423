import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit3,
  Eye,
  ToggleLeft,
  ToggleRight,
  Image,
  Clock,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { classNames, formatDate } from '@/utils';
import TemplateDetail from './TemplateDetail';

export default function Templates() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { templates } = useAppStore();
  
  if (id) {
    return <TemplateDetail />;
  }
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const categories = [...new Set(templates.map(t => t.projectCategory))];
  
  const filteredTemplates = templates.filter(t => {
    if (searchText && !t.projectName.includes(searchText)) return false;
    if (selectedCategory && t.projectCategory !== selectedCategory) return false;
    if (filterStatus === 'active' && !t.isActive) return false;
    if (filterStatus === 'inactive' && t.isActive) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 font-serif">标准模板</h1>
          <p className="text-sm text-ink-500 mt-1">各医美项目拍摄规范与标准配置</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建模板
        </button>
      </div>

      <div className="card-static p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                placeholder="搜索项目名称..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-64 pl-9 pr-4 py-2 text-sm border border-ink-200 rounded-sm focus:outline-none focus:border-primary-400"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-ink-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-sm border border-ink-200 rounded-sm px-3 py-2 focus:outline-none focus:border-primary-400 bg-white"
              >
                <option value="">全部分类</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center gap-1 bg-ink-50 rounded-sm p-1">
              {[
                { value: 'all', label: '全部' },
                { value: 'active', label: '启用中' },
                { value: 'inactive', label: '已停用' },
              ].map(tab => (
                <button
                  key={tab.value}
                  onClick={() => setFilterStatus(tab.value as 'all' | 'active' | 'inactive')}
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
          </div>
          
          <span className="text-sm text-ink-500">共 {filteredTemplates.length} 个模板</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            className="card overflow-hidden group cursor-pointer"
            onClick={() => navigate(`/templates/${template.id}`)}
          >
            <div className="relative h-40 bg-ink-100 overflow-hidden">
              <img
                src={template.coverImage}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-3 left-4 right-4">
                <h3 className="text-white font-medium text-lg font-serif">{template.projectName}</h3>
                <p className="text-white/70 text-xs mt-0.5">{template.projectCategory}</p>
              </div>
              <div className="absolute top-3 right-3">
                {template.isActive ? (
                  <span className="tag bg-success-500/90 text-white">启用中</span>
                ) : (
                  <span className="tag bg-ink-500/80 text-white">已停用</span>
                )}
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-1 text-sm text-ink-600">
                  <Image className="w-4 h-4 text-ink-400" />
                  {template.angles.length} 个角度
                </div>
                <div className="flex items-center gap-1 text-sm text-ink-600">
                  <Clock className="w-4 h-4 text-ink-400" />
                  {template.followupNodes.length} 个节点
                </div>
              </div>
              
              <p className="text-sm text-ink-500 line-clamp-2 mb-3">
                {template.description}
              </p>
              
              <div className="flex items-center justify-between pt-3 border-t border-ink-50">
                <span className="text-xs text-ink-400">
                  更新于 {formatDate(template.updateTime, 'MM-DD')}
                </span>
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium inline-flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  查看详情
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
