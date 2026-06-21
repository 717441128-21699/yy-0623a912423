import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  Save,
  Plus,
  Trash2,
  GripVertical,
  Eye,
  EyeOff,
  Clock,
  Image,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { classNames } from '@/utils';

export default function TemplateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { templates } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [expandedSection, setExpandedSection] = useState<'angles' | 'nodes'>('angles');

  const template = templates.find(t => t.id === id);

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Image className="w-12 h-12 text-ink-300 mb-4" />
        <p className="text-ink-500">模板不存在</p>
        <button
          onClick={() => navigate('/templates')}
          className="btn-outline mt-4"
        >
          返回列表
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/templates')}
            className="p-2 hover:bg-ink-100 rounded-sm transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-ink-600" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-ink-900 font-serif">
              {template.projectName}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="tag tag-info">{template.projectCategory}</span>
              {template.isActive ? (
                <span className="tag tag-success">启用中</span>
              ) : (
                <span className="tag tag-default">已停用</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={classNames(
              'btn-secondary flex items-center gap-2',
              isEditing && 'bg-primary-50 border-primary-400 text-primary-600'
            )}
          >
            <Edit3 className="w-4 h-4" />
            {isEditing ? '编辑中' : '编辑模板'}
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            保存
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <div className="col-span-3 space-y-5">
          <div className="card-static p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <Image className="w-5 h-5 text-primary-600" />
                拍摄角度要求
                <span className="text-sm font-normal text-ink-400 ml-2">
                  {template.angles.length} 个角度
                </span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExpandedSection(expandedSection === 'angles' ? null : 'angles')}
                  className="p-1 hover:bg-ink-100 rounded-sm"
                >
                  {expandedSection === 'angles' ? (
                    <ChevronUp className="w-4 h-4 text-ink-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-500" />
                  )}
                </button>
                {isEditing && (
                  <button className="btn-outline text-sm flex items-center gap-1">
                    <Plus className="w-4 h-4" />
                    添加角度
                  </button>
                )}
              </div>
            </div>
            
            {expandedSection === 'angles' && (
              <div className="space-y-3">
                {template.angles.map((angle, idx) => (
                  <div
                    key={angle.id}
                    className={classNames(
                      'flex items-center gap-4 p-4 bg-ink-50 rounded-sm group hover:bg-primary-50/50 transition-colors',
                      isEditing && 'cursor-move'
                    )}
                  >
                    {isEditing && (
                      <GripVertical className="w-5 h-5 text-ink-300 cursor-grab" />
                    )}
                    
                    <div className="w-20 h-20 bg-white rounded-sm overflow-hidden flex-shrink-0 shadow-sm">
                      <div className="w-full h-full bg-gradient-to-br from-ink-100 to-ink-200 flex items-center justify-center">
                        <Image className="w-8 h-8 text-ink-300" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink-900">{angle.name}</span>
                        {angle.isRequired && (
                          <span className="tag tag-danger">必拍</span>
                        )}
                        <span className="text-xs text-ink-400">#{idx + 1}</span>
                      </div>
                      <p className="text-sm text-ink-500 mt-1">{angle.description}</p>
                    </div>
                    
                    {isEditing ? (
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 text-ink-500 hover:text-danger-600 hover:bg-danger-50 rounded-sm">
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-ink-500 hover:text-primary-600 hover:bg-primary-50 rounded-sm">
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        查看示例
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-static p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent-500" />
                术后随访节点
                <span className="text-sm font-normal text-ink-400 ml-2">
                  {template.followupNodes.length} 个节点
                </span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExpandedSection(expandedSection === 'nodes' ? null : 'nodes')}
                  className="p-1 hover:bg-ink-100 rounded-sm"
                >
                  {expandedSection === 'nodes' ? (
                    <ChevronUp className="w-4 h-4 text-ink-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-500" />
                  )}
                </button>
                {isEditing && (
                  <button className="btn-outline text-sm flex items-center gap-1">
                    <Plus className="w-4 h-4" />
                    添加节点
                  </button>
                )}
              </div>
            </div>
            
            {expandedSection === 'nodes' && (
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-ink-200"></div>
                <div className="space-y-4">
                  {template.followupNodes.map((node, idx) => (
                    <div key={node.id} className="relative flex items-center gap-4 pl-12">
                      <div className={classNames(
                        'absolute left-2.5 w-5 h-5 rounded-full border-2 flex items-center justify-center',
                        node.isRequired
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-ink-300 bg-white'
                      )}>
                        {node.isRequired && (
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                        )}
                      </div>
                      
                      <div className={classNames(
                        'flex-1 p-3 bg-ink-50 rounded-sm group hover:bg-primary-50/50 transition-colors',
                        idx === 0 && 'border-l-4 border-primary-500'
                      )}>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium text-ink-900">{node.name}</span>
                            {node.isRequired && (
                              <span className="tag tag-danger ml-2">必拍</span>
                            )}
                          </div>
                          <span className="text-sm text-ink-500">
                            术后 {node.daysAfterSurgery} 天
                          </span>
                        </div>
                      </div>
                      
                      {isEditing && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1 text-ink-500 hover:text-primary-600 rounded-sm">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-ink-500 hover:text-danger-600 rounded-sm">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card-static p-5">
            <h3 className="section-title mb-4">模板信息</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">项目名称</span>
                <span className="text-ink-900 font-medium">{template.projectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">项目分类</span>
                <span className="text-ink-900">{template.projectCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">状态</span>
                {template.isActive ? (
                  <span className="tag tag-success">启用中</span>
                ) : (
                  <span className="tag tag-default">已停用</span>
                )}
              </div>
              <div className="border-t border-ink-100 pt-3">
                <span className="text-ink-500 block mb-1">模板描述</span>
                <p className="text-ink-700">{template.description}</p>
              </div>
            </div>
          </div>

          <div className="card-static p-5">
            <h3 className="section-title mb-4">统计信息</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-ink-50 rounded-sm">
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4 text-primary-500" />
                  <span className="text-sm text-ink-600">拍摄角度</span>
                </div>
                <span className="text-lg font-semibold text-ink-900 font-serif">
                  {template.angles.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-ink-50 rounded-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-accent-500" />
                  <span className="text-sm text-ink-600">随访节点</span>
                </div>
                <span className="text-lg font-semibold text-ink-900 font-serif">
                  {template.followupNodes.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-ink-50 rounded-sm">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-success-500" />
                  <span className="text-sm text-ink-600">总拍摄张数</span>
                </div>
                <span className="text-lg font-semibold text-ink-900 font-serif">
                  {template.angles.length * template.followupNodes.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
