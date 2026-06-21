import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardCheck,
  FileText,
  AlertTriangle,
  ShieldCheck,
  BarChart3,
  Settings,
  Bell,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const navItems = [
  { path: '/overview', label: '门店总览', icon: LayoutDashboard },
  { path: '/inspection', label: '质检抽查', icon: ClipboardCheck },
  { path: '/templates', label: '标准模板', icon: FileText },
  { path: '/rectification', label: '整改跟踪', icon: AlertTriangle },
  { path: '/compliance', label: '案例合规', icon: ShieldCheck },
  { path: '/reports', label: '排行报表', icon: BarChart3 },
];

export default function Sidebar() {
  const location = useLocation();
  const { pendingRectifications } = useAppStore();

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="w-60 h-screen bg-white shadow-nav flex flex-col fixed left-0 top-0 z-30">
      <div className="h-16 flex items-center px-5 border-b border-ink-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-700 rounded-sm flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-base font-semibold text-ink-900 leading-tight">影像质控</h1>
            <p className="text-xs text-ink-500">Quality Control</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-3 overflow-y-auto">
        <div className="px-4 mb-2">
          <p className="text-xs font-medium text-ink-400 uppercase tracking-wider">质量管理</p>
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`nav-item ${active ? 'nav-item-active' : ''}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium flex-1">{item.label}</span>
              {item.path === '/rectification' && pendingRectifications > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 bg-danger-500 text-white text-xs font-medium rounded-full">
                  {pendingRectifications > 99 ? '99+' : pendingRectifications}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-ink-100 p-3">
        <div className="nav-item rounded-sm">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">系统设置</span>
        </div>
      </div>
    </aside>
  );
}
