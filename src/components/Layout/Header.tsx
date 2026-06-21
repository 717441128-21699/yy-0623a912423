import { useLocation } from 'react-router-dom';
import { Bell, Search, ChevronDown, User } from 'lucide-react';

const breadcrumbMap: Record<string, string> = {
  '/overview': '门店总览',
  '/inspection': '质检抽查',
  '/templates': '标准模板',
  '/rectification': '整改跟踪',
  '/compliance': '案例合规',
  '/reports': '排行报表',
};

export default function Header() {
  const location = useLocation();
  
  const currentPath = Object.keys(breadcrumbMap).find(path => 
    location.pathname.startsWith(path)
  );
  const pageTitle = currentPath ? breadcrumbMap[currentPath] : '首页';

  return (
    <header className="h-16 bg-white border-b border-ink-100 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <nav className="flex items-center text-sm">
          <span className="text-ink-500">首页</span>
          <span className="mx-2 text-ink-300">/</span>
          <span className="text-ink-900 font-medium">{pageTitle}</span>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="搜索病例、门店、医生..."
            className="w-64 pl-9 pr-4 py-2 text-sm bg-ink-50 border border-transparent rounded-sm focus:outline-none focus:border-primary-300 focus:bg-white transition-colors"
          />
        </div>

        <button className="relative p-2 text-ink-500 hover:text-primary-600 hover:bg-primary-50 rounded-sm transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full"></span>
        </button>

        <div className="h-6 w-px bg-ink-200"></div>

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-sm flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-ink-900 leading-tight">张督导</p>
            <p className="text-xs text-ink-500">总部质控部</p>
          </div>
          <ChevronDown className="w-4 h-4 text-ink-400 group-hover:text-primary-600 transition-colors" />
        </div>
      </div>
    </header>
  );
}
